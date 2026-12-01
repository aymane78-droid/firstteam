// Stockage des votes Tatum 5 dans Upstash Redis (base gratuite branchée depuis Vercel → Storage).
// Les variables KV_REST_API_URL / KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL / _TOKEN) sont ajoutées par Vercel.
// Pas de dépendance : on parle à l'API REST d'Upstash avec fetch.
// En local, T5_VOTE_TEST=1 remplace Redis par une mémoire temporaire (tests uniquement).
import { createHash } from "crypto";

type Cmd = (string | number)[];

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const MODE_TEST = process.env.T5_VOTE_TEST === "1";

export const voteBranche = () => Boolean((URL_ && TOKEN) || MODE_TEST);

// --- mémoire de test ---
const mem = { kv: new Map<string, string>(), counts: new Map<string, number>(), list: [] as string[] };
function memExec(c: Cmd): unknown {
  const [op, k, ...a] = c.map(String);
  switch (op) {
    case "SET": if (a.includes("NX") && mem.kv.has(k)) return null; mem.kv.set(k, a[0]); return "OK";
    case "INCR": { const n = Number(mem.kv.get(k) ?? 0) + 1; mem.kv.set(k, String(n)); return n; }
    case "EXPIRE": return 1;
    case "HINCRBY": { const n = (mem.counts.get(a[0]) ?? 0) + Number(a[1]); mem.counts.set(a[0], n); return n; }
    case "HGETALL": return [...mem.counts].flatMap(([f, v]) => [f, String(v)]);
    case "RPUSH": mem.list.push(a[0]); return mem.list.length;
    case "LRANGE": return mem.list.slice();
  }
  return null;
}

async function pipeline(cmds: Cmd[]): Promise<unknown[]> {
  if (!URL_ || !TOKEN) {
    if (MODE_TEST) return cmds.map(memExec);
    throw new Error("vote-non-branche");
  }
  const res = await fetch(`${URL_}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`redis-${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  return out.map((r) => { if (r.error) throw new Error(r.error); return r.result; });
}

const P = "t5:";
const hash = (s: string) => createHash("sha256").update(`ft-t5:${s}`).digest("hex").slice(0, 32);

/** Même personne = même email : minuscules, sans « +alias », sans points pour Gmail. */
export function normaliserEmail(e: string) {
  const [u0, d0] = e.trim().toLowerCase().split("@");
  if (!u0 || !d0) return "";
  let u = u0.split("+")[0];
  const d = d0 === "googlemail.com" ? "gmail.com" : d0;
  if (d === "gmail.com") u = u.replace(/\./g, "");
  return `${u}@${d}`;
}

export type ResultatVote = "ok" | "deja-vote" | "trop-de-votes";

/** Enregistre un vote : 1 par email, et au plus 30 votes par heure depuis une même connexion. */
export async function enregistrerVote(v: { id: string; prenom: string; email: string; ip: string }): Promise<ResultatVote> {
  const ipKey = `${P}ip:${hash(v.ip)}:${Math.floor(Date.now() / 3_600_000)}`;
  const [nIp] = await pipeline([["INCR", ipKey], ["EXPIRE", ipKey, 3700]]);
  if (Number(nIp) > 30) return "trop-de-votes";

  const [set] = await pipeline([["SET", `${P}email:${hash(v.email)}`, v.id, "NX"]]);
  if (set === null) return "deja-vote";

  await pipeline([
    ["HINCRBY", `${P}compte`, v.id, 1],
    ["RPUSH", `${P}votes`, JSON.stringify({ t: new Date().toISOString(), id: v.id, prenom: v.prenom, email: v.email })],
  ]);
  return "ok";
}

export async function lireResultats() {
  const [h, l] = await pipeline([["HGETALL", `${P}compte`], ["LRANGE", `${P}votes`, 0, -1]]);
  const comptes: Record<string, number> = {};
  if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) comptes[String(h[i])] = Number(h[i + 1]);
  else if (h && typeof h === "object") for (const [k, n] of Object.entries(h)) comptes[k] = Number(n);
  const votes = (Array.isArray(l) ? l : []).map((s) => JSON.parse(String(s)) as { t: string; id: string; prenom: string; email: string });
  return { comptes, votes };
}
