// Enregistrement des pronos Big Ticket dans Redis (un hash par édition : id du compte → pronos JSON)
// et compteurs « % de la commu » par match (combien ont choisi l'extérieur / le domicile).
import { redis, enObjet } from "./redis";
import { BT_EDITION, BT_TITRE, MATCHS, nettoyer, score, ordreClassement, resultatsComplets, nettoyerResultats, type Pronos, type Resultats } from "@/app/lib/big-ticket";

const K = `ft:bt:${BT_EDITION}`;
const kPronos = `${K}:pronos`;
const kStats = `${K}:stats`;
const kDates = `${K}:maj`;
const kResultats = `${K}:resultats`; // JSON des résultats officiels (saisis dans l'admin)
const kClassement = `${K}:classement`; // JSON du classement calculé à l'enregistrement des résultats
const kScores = `${K}:scores`; // hash id → { pts, rang } (pour « Mes participations »)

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

/* ---------- Après la soirée : résultats, classement ---------- */

export type Participant = { id: string; pseudo: string; email: string; pronos: Pronos; maj: string };

/** Tous les Big Tickets enregistrés, avec le pseudo et l'email du compte (admin et classement). */
export async function participants(): Promise<Participant[]> {
  const [hp, hd] = await redis([["HGETALL", kPronos], ["HGETALL", kDates]]);
  const pronos = enObjet(hp), dates = enObjet(hd);
  const ids = Object.keys(pronos);
  const out: Participant[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const lot = ids.slice(i, i + 200);
    const res = await redis(lot.map((id) => ["HMGET", `ft:u:${id}`, "pseudo", "email"]));
    lot.forEach((id, j) => {
      const [pseudo, email] = (Array.isArray(res[j]) ? res[j] : []) as (string | null)[];
      let p: Pronos = {};
      try { p = nettoyer(JSON.parse(pronos[id])); } catch {}
      out.push({ id, pseudo: pseudo ?? "", email: email ?? "", pronos: p, maj: dates[id] ?? "" });
    });
  }
  return out.filter((x) => x.email); // comptes supprimés entre-temps : retirés
}

export type LigneClassement = { id: string; rang: number; pseudo: string; pts: number; marqueurs: number; vainqueurs: number; maj: string };

export async function lireResultats(): Promise<Resultats | null> {
  const [v] = await redis([["GET", kResultats]]);
  if (!v) return null;
  try { return nettoyerResultats(JSON.parse(String(v))); } catch { return null; }
}

export async function lireClassement(): Promise<LigneClassement[]> {
  const [v] = await redis([["GET", kClassement]]);
  try { return v ? JSON.parse(String(v)) : []; } catch { return []; }
}

/** Calcule le classement à partir de résultats et de participants (sans rien enregistrer). */
export function classer(r: Resultats, liste: Participant[]): LigneClassement[] {
  return liste
    .map((x) => { const s = score(x.pronos, r); return { id: x.id, rang: 0, pseudo: x.pseudo || "anonyme", pts: s.pts, marqueurs: s.marqueurs, vainqueurs: s.vainqueurs, maj: x.maj }; })
    .sort(ordreClassement)
    .map((l, i) => ({ ...l, rang: i + 1 }));
}

/** Enregistre les résultats officiels et recalcule le classement (si les 5 matchs sont saisis). */
export async function enregistrerResultats(r: Resultats) {
  const cmds: (string | number)[][] = [["SET", kResultats, JSON.stringify(r)]];
  let classement: LigneClassement[] = [];
  if (resultatsComplets(r)) {
    classement = classer(r, await participants());
    cmds.push(["SET", kClassement, JSON.stringify(classement)], ["DEL", kScores]);
    for (let i = 0; i < classement.length; i += 300) {
      const lot = classement.slice(i, i + 300);
      cmds.push(["HSET", kScores, ...lot.flatMap((l) => [l.id, JSON.stringify({ pts: l.pts, rang: l.rang })])]);
    }
  } else cmds.push(["DEL", kClassement, kScores]);
  await redis(cmds);
  return classement;
}

/** Points et rang d'un compte (null tant que le classement n'est pas calculé). */
export async function scoreDe(id: string): Promise<{ pts: number; rang: number } | null> {
  const [v] = await redis([["HGET", kScores, id]]);
  try { return v ? JSON.parse(String(v)) : null; } catch { return null; }
}
