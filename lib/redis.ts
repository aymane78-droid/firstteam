// Accès à la base Upstash Redis (branchée depuis Vercel → Storage → Upstash for Redis).
// Variables ajoutées par Vercel : KV_REST_API_URL / KV_REST_API_TOKEN (ou UPSTASH_REDIS_REST_URL / _TOKEN).
// Pas de dépendance : API REST d'Upstash via fetch. En local, COMPTE_TEST=1 ou T5_VOTE_TEST=1 remplace Redis
// par une mémoire temporaire (tests uniquement, perdue au redémarrage).

export type Cmd = (string | number)[];

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const MODE_TEST = process.env.COMPTE_TEST === "1" || process.env.T5_VOTE_TEST === "1";

export const redisBranche = () => Boolean((URL_ && TOKEN) || MODE_TEST);

// --- mémoire de test ---
type Val = string | Map<string, string> | Set<string> | string[];
const g = globalThis as unknown as { __ftMem?: Map<string, { v: Val; exp?: number }> };
const mem = (g.__ftMem ??= new Map());
const vivant = (k: string) => { const e = mem.get(k); if (e?.exp && e.exp < Date.now()) { mem.delete(k); return undefined; } return e; };

function memExec(c: Cmd): unknown {
  const [op0, k = "", ...a] = c.map(String);
  const op = op0.toUpperCase();
  const e = vivant(k);
  switch (op) {
    case "GET": return typeof e?.v === "string" ? e.v : null;
    case "SET": {
      const nx = a.includes("NX"); const exI = a.indexOf("EX");
      if (nx && e) return null;
      mem.set(k, { v: a[0], exp: exI >= 0 ? Date.now() + Number(a[exI + 1]) * 1000 : undefined });
      return "OK";
    }
    case "DEL": { let n = 0; for (const key of [k, ...a]) if (mem.delete(key)) n++; return n; }
    case "INCR": { const n = Number(typeof e?.v === "string" ? e.v : 0) + 1; mem.set(k, { v: String(n), exp: e?.exp }); return n; }
    case "EXPIRE": { if (e) e.exp = Date.now() + Number(a[0]) * 1000; return e ? 1 : 0; }
    case "HSET": { const m = e?.v instanceof Map ? e.v : new Map<string, string>(); for (let i = 0; i < a.length; i += 2) m.set(a[i], a[i + 1]); mem.set(k, { v: m, exp: e?.exp }); return 1; }
    case "HGETALL": return e?.v instanceof Map ? [...e.v].flat() : [];
    case "HGET": return e?.v instanceof Map ? e.v.get(a[0]) ?? null : null;
    case "HMGET": return a.map((f) => (e?.v instanceof Map ? e.v.get(f) ?? null : null));
    case "HINCRBY": { const m = e?.v instanceof Map ? e.v : new Map<string, string>(); const n = Number(m.get(a[0]) ?? 0) + Number(a[1]); m.set(a[0], String(n)); mem.set(k, { v: m }); return n; }
    case "SADD": { const s = e?.v instanceof Set ? e.v : new Set<string>(); a.forEach((x) => s.add(x)); mem.set(k, { v: s }); return 1; }
    case "SREM": { if (e?.v instanceof Set) a.forEach((x) => (e.v as Set<string>).delete(x)); return 1; }
    case "SMEMBERS": return e?.v instanceof Set ? [...e.v] : [];
    case "RPUSH": { const l = Array.isArray(e?.v) ? e.v : []; l.push(...a); mem.set(k, { v: l }); return l.length; }
    case "LRANGE": return Array.isArray(e?.v) ? e.v.slice() : [];
    case "HDEL": { if (e?.v instanceof Map) a.forEach((x) => (e.v as Map<string, string>).delete(x)); return 1; }
    case "HLEN": return e?.v instanceof Map ? e.v.size : 0;
    case "LLEN": return Array.isArray(e?.v) ? e.v.length : 0;
    case "SCAN": {
      const mi = a.indexOf("MATCH"); const re = new RegExp("^" + (mi >= 0 ? a[mi + 1] : "*").replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$");
      return ["0", [...mem.keys()].filter((key) => re.test(key) && vivant(key))];
    }
  }
  return null;
}

/** Exécute plusieurs commandes Redis d'un coup et renvoie leurs résultats dans l'ordre. */
export async function redis(cmds: Cmd[]): Promise<unknown[]> {
  if (!URL_ || !TOKEN) {
    if (MODE_TEST) return cmds.map(memExec);
    throw new Error("redis-non-branche");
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

/** Transforme la réponse d'un HGETALL (liste clé, valeur, clé, valeur…) en objet. */
export function enObjet(h: unknown): Record<string, string> {
  const o: Record<string, string> = {};
  if (Array.isArray(h)) for (let i = 0; i < h.length; i += 2) o[String(h[i])] = String(h[i + 1]);
  else if (h && typeof h === "object") for (const [k, v] of Object.entries(h)) o[k] = String(v);
  return o;
}
