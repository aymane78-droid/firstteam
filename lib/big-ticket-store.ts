// Enregistrement des pronos Big Ticket dans Redis (un hash par édition : id du compte → pronos JSON)
// et compteurs « % de la commu » par match (combien ont choisi l'extérieur / le domicile).
import { redis, enObjet } from "./redis";
import { BT_EDITION, BT_TITRE, MATCHS, nettoyer, type Pronos } from "@/app/lib/big-ticket";

const K = `ft:bt:${BT_EDITION}`;
const kPronos = `${K}:pronos`;
const kStats = `${K}:stats`;
const kDates = `${K}:maj`;

export async function pronosDe(id: string): Promise<Pronos | null> {
  const [v] = await redis([["HGET", kPronos, id]]);
  if (!v) return null;
  try { return nettoyer(JSON.parse(String(v))); } catch { return null; }
}

export type Stats = Record<string, { ext: number; dom: number }>;

export async function statsCommu(): Promise<Stats> {
  const [h] = await redis([["HGETALL", kStats]]);
  const o = enObjet(h);
  const s: Stats = {};
  for (const m of MATCHS) s[m.id] = { ext: Number(o[`${m.id}:0`] ?? 0), dom: Number(o[`${m.id}:1`] ?? 0) };
  return s;
}

export async function nbJoueurs(): Promise<number> {
  const [n] = await redis([["HLEN", kPronos]]);
  return Number(n ?? 0);
}

/** Enregistre (ou remplace) les pronos d'un compte et met à jour les compteurs de la commu. */
export async function enregistrerPronos(id: string, pronos: Pronos) {
  const avant = (await pronosDe(id)) ?? {};
  const cmds: (string | number)[][] = [];
  for (const m of MATCHS) {
    const a = avant[m.id]?.v, b = pronos[m.id]?.v;
    if (a === b) continue;
    if (a === 0 || a === 1) cmds.push(["HINCRBY", kStats, `${m.id}:${a}`, -1]);
    if (b === 0 || b === 1) cmds.push(["HINCRBY", kStats, `${m.id}:${b}`, 1]);
  }
  const premiere = Object.keys(avant).length === 0;
  const maintenant = new Date().toISOString();
  cmds.push(["HSET", kPronos, id, JSON.stringify(pronos)], ["HSET", kDates, id, maintenant]);
  // Première participation : une ligne dans « Mes participations » du compte.
  if (premiere) cmds.push(["RPUSH", `ft:u:${id}:jeux`, JSON.stringify({ jeu: `big-ticket-${BT_EDITION}`, titre: BT_TITRE, date: maintenant })]);
  await redis(cmds);
}
