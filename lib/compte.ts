// Comptes First Team : connexion par code à 6 chiffres envoyé par email (pas de mot de passe),
// session dans un cookie signé, profil (prénom, pseudo, news) stocké dans Redis.
// Secret de signature : AUTH_SECRET si défini, sinon dérivé de BLOB_READ_WRITE_TOKEN (jamais dans le code).
import { createHmac, randomInt, timingSafeEqual, scryptSync, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { redis, enObjet } from "./redis";
import { BT_EDITION, BT_RESULTATS } from "@/app/lib/big-ticket";

const SECRET = process.env.AUTH_SECRET || `ft-compte:${process.env.BLOB_READ_WRITE_TOKEN ?? "dev-local"}`;
const hmac = (s: string) => createHmac("sha256", SECRET).update(s).digest("base64url");

export const COOKIE = "ft_compte";
const DUREE_SESSION = 60 * 60 * 24 * 60; // 60 jours
const DUREE_CODE = 10 * 60; // 10 minutes
const MAX_ESSAIS = 5;
const MAX_ENVOIS = 3; // par adresse et par tranche de 10 min

export const normaliserEmail = (e: string) => e.trim().toLowerCase();
export const emailValide = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 120;
export const idDe = (email: string) => hmac(`id:${email}`).slice(0, 22);

export type Compte = { id: string; email: string; prenom: string; pseudo: string; news: boolean; cree: string; complet: boolean };

const P = "ft:";
const kUser = (id: string) => `${P}u:${id}`;
const kPseudo = (p: string) => `${P}pseudo:${p.toLowerCase()}`;

/* ---------- Code de connexion ---------- */

export type ResultatEnvoi = "ok" | "trop-envois" | "trop-ip";

/** Crée un code à 6 chiffres pour cette adresse (stocké haché, valable 10 min). Renvoie le code à envoyer. */
export async function creerCode(email: string, ip: string): Promise<{ r: ResultatEnvoi; code?: string }> {
  const id = idDe(email);
  const ipKey = `${P}ip:${hmac(ip).slice(0, 16)}:${Math.floor(Date.now() / 3_600_000)}`;
  const [nIp, , nEnvois] = await redis([["INCR", ipKey], ["EXPIRE", ipKey, 3700], ["INCR", `${P}envois:${id}`], ["EXPIRE", `${P}envois:${id}`, DUREE_CODE]]);
  if (Number(nIp) > 20) return { r: "trop-ip" };
  if (Number(nEnvois) > MAX_ENVOIS) return { r: "trop-envois" };
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await redis([["SET", `${P}code:${id}`, hmac(`code:${id}:${code}`), "EX", DUREE_CODE], ["DEL", `${P}essais:${id}`]]);
  return { r: "ok", code };
}

export type ResultatCode = "ok" | "invalide" | "expire" | "trop-essais";

/** Vérifie le code. Si bon : crée le compte au besoin et renvoie l'id. */
export async function verifierCode(email: string, code: string): Promise<{ r: ResultatCode; id?: string; nouveau?: boolean }> {
  const id = idDe(email);
  const [attendu, nEssais] = await redis([["GET", `${P}code:${id}`], ["INCR", `${P}essais:${id}`], ["EXPIRE", `${P}essais:${id}`, DUREE_CODE]]);
  if (!attendu) return { r: "expire" };
  if (Number(nEssais) > MAX_ESSAIS) { await redis([["DEL", `${P}code:${id}`]]); return { r: "trop-essais" }; }
  const a = Buffer.from(String(attendu)), b = Buffer.from(hmac(`code:${id}:${code.trim()}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return { r: "invalide" };

  await redis([["DEL", `${P}code:${id}`, `${P}essais:${id}`], ["HSET", kUser(id), "vu", new Date().toISOString()]]);
  const [cree] = await redis([["HGET", kUser(id), "cree"]]);
  if (!cree) {
    await redis([["HSET", kUser(id), "email", email, "cree", new Date().toISOString(), "vu", new Date().toISOString(), "sv", "1", "news", "0"]]);
    return { r: "ok", id, nouveau: true };
  }
  return { r: "ok", id, nouveau: false };
}

/* ---------- Mot de passe ---------- */

export const mdpValide = (m: string) => typeof m === "string" && m.length >= 8 && m.length <= 100;

function hacherMdp(m: string) {
  const sel = randomBytes(16).toString("base64url");
  return `s1$${sel}$${scryptSync(m, sel, 32).toString("base64url")}`;
}
function mdpCorrect(m: string, stocke: string) {
  const [v, sel, h] = stocke.split("$");
  if (v !== "s1" || !sel || !h) return false;
  const a = Buffer.from(h, "base64url"), b = scryptSync(m, sel, 32);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Enregistre le mot de passe du compte et déconnecte ses autres sessions (nouvelle version de session). */
export async function definirMdp(id: string, m: string) {
  await redis([["HSET", kUser(id), "pw", hacherMdp(m)], ["HINCRBY", kUser(id), "sv", 1]]);
}

export const compteAvecMdp = async (email: string) => {
  const [pw] = await redis([["HGET", kUser(idDe(email)), "pw"]]);
  return !!pw;
};

export type ResultatMdp = "ok" | "inconnu" | "sans-mdp" | "faux" | "trop-essais";

/** Connexion email + mot de passe (10 essais ratés max par adresse et par quart d'heure). */
export async function connexionMdp(email: string, m: string): Promise<{ r: ResultatMdp; id?: string }> {
  const id = idDe(email);
  const kEss = `${P}mdp-essais:${id}`;
  const [h, n] = await redis([["HGETALL", kUser(id)], ["GET", kEss]]);
  if (Number(n ?? 0) >= 10) return { r: "trop-essais" };
  const u = enObjet(h);
  if (!u.email) return { r: "inconnu" };
  if (!u.pw) return { r: "sans-mdp" };
  if (!mdpCorrect(m, u.pw)) { await redis([["INCR", kEss], ["EXPIRE", kEss, 900]]); return { r: "faux" }; }
  await redis([["DEL", kEss], ["HSET", kUser(id), "vu", new Date().toISOString()]]);
  return { r: "ok", id };
}

/* ---------- Session (cookie signé) ---------- */

export async function ouvrirSession(id: string) {
  const [sv] = await redis([["HGET", kUser(id), "sv"]]);
  const exp = Math.floor(Date.now() / 1000) + DUREE_SESSION;
  const data = `${id}.${sv ?? "1"}.${exp}`;
  (await cookies()).set(COOKIE, `${data}.${hmac(`session:${data}`)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DUREE_SESSION,
  });
}

export async function fermerSession() {
  (await cookies()).delete(COOKIE);
}

/** Compte connecté (ou null). Vérifie la signature, l'expiration et la version de session. */
export async function compteConnecte(): Promise<Compte | null> {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const parts = v.split(".");
  if (parts.length !== 4) return null;
  const [id, sv, exp, sig] = parts;
  const a = Buffer.from(sig), b = Buffer.from(hmac(`session:${id}.${sv}.${exp}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (Number(exp) * 1000 < Date.now()) return null;
  try {
    const [h] = await redis([["HGETALL", kUser(id)]]);
    const u = enObjet(h);
    if (!u.email || u.sv !== sv) return null;
    return { id, email: u.email, prenom: u.prenom ?? "", pseudo: u.pseudo ?? "", news: u.news === "1", cree: u.cree, complet: !!(u.prenom && u.pseudo) };
  } catch {
    return null;
  }
}

/* ---------- Profil ---------- */

export const pseudoValide = (p: string) => /^[\p{L}\p{N}_.-]{3,20}$/u.test(p);

export type ResultatProfil = "ok" | "pseudo-pris" | "pseudo-invalide" | "prenom-invalide";

export async function majProfil(c: Compte, d: { prenom: string; pseudo: string; news: boolean }): Promise<ResultatProfil> {
  const prenom = d.prenom.trim().slice(0, 40);
  const pseudo = d.pseudo.trim();
  if (!prenom) return "prenom-invalide";
  if (!pseudoValide(pseudo)) return "pseudo-invalide";
  if (pseudo.toLowerCase() !== c.pseudo.toLowerCase()) {
    const [ok] = await redis([["SET", kPseudo(pseudo), c.id, "NX"]]);
    if (ok === null) return "pseudo-pris";
    if (c.pseudo) await redis([["DEL", kPseudo(c.pseudo)]]);
  }
  await redis([["HSET", kUser(c.id), "prenom", prenom, "pseudo", pseudo, "news", d.news ? "1" : "0", "maj", new Date().toISOString()]]);
  return "ok";
}

/** Supprime un compte par son id (page admin). */
export async function supprimerParId(id: string) {
  const [h] = await redis([["HGETALL", kUser(id)]]);
  const u = enObjet(h);
  if (!u.email) return false;
  await redis([["DEL", kUser(id), `${P}u:${id}:jeux`], ["HDEL", `${P}bt:${BT_EDITION}:pronos`, id], ...(u.pseudo ? [["DEL", kPseudo(u.pseudo)] as (string | number)[]] : [])]);
  return true;
}

export type LigneAdmin = { id: string; email: string; prenom: string; pseudo: string; news: boolean; cree: string; vu: string; complet: boolean; jeux: number };

/** Tous les comptes (page admin). Parcourt les clés ft:u:<id> par paquets. */
export async function listerComptes(): Promise<LigneAdmin[]> {
  const ids: string[] = [];
  let curseur = "0";
  for (let tour = 0; tour < 200; tour++) {
    const [r] = await redis([["SCAN", curseur, "MATCH", `${P}u:*`, "COUNT", 1000]]);
    const [suivant, cles] = r as [string, string[]];
    for (const k of cles) { const id = k.slice(`${P}u:`.length); if (!id.includes(":")) ids.push(id); }
    curseur = String(suivant);
    if (curseur === "0") break;
  }
  const lignes: LigneAdmin[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const lot = ids.slice(i, i + 200);
    const res = await redis(lot.flatMap((id) => [["HGETALL", kUser(id)], ["LLEN", `${P}u:${id}:jeux`]] as (string | number)[][]));
    lot.forEach((id, j) => {
      const u = enObjet(res[j * 2]);
      if (!u.email) return;
      lignes.push({ id, email: u.email, prenom: u.prenom ?? "", pseudo: u.pseudo ?? "", news: u.news === "1", cree: u.cree ?? "", vu: u.vu ?? u.cree ?? "", complet: !!(u.prenom && u.pseudo), jeux: Number(res[j * 2 + 1] ?? 0) });
    });
  }
  return lignes.sort((a, b) => b.cree.localeCompare(a.cree));
}

/** Supprime le compte et ses données (RGPD). Les participations aux jeux seront ajoutées ici. */
export async function supprimerCompte(c: Compte) {
  await redis([["DEL", kUser(c.id), `${P}u:${c.id}:jeux`], ["HDEL", `${P}bt:${BT_EDITION}:pronos`, c.id], ...(c.pseudo ? [["DEL", kPseudo(c.pseudo)] as (string | number)[]] : [])]);
}

/** Participations aux jeux (liste JSON), alimentée par les jeux eux-mêmes (Big Ticket, quiz…). */
export async function participations(c: Compte): Promise<{ jeu: string; titre: string; date: string; points?: number; rang?: number }[]> {
  const [l, sc] = await redis([["LRANGE", `${P}u:${c.id}:jeux`, 0, -1], ["HGET", `${P}bt:${BT_EDITION}:scores`, c.id]]);
  // Big Ticket : points et rang une fois les résultats publiés.
  let bt: { pts: number; rang: number } | null = null;
  try { bt = sc && Date.now() >= +BT_RESULTATS ? JSON.parse(String(sc)) : null; } catch {}
  return (Array.isArray(l) ? l : []).map((s) => { try { return JSON.parse(String(s)); } catch { return null; } }).filter(Boolean)
    .map((j: { jeu: string; titre: string; date: string; points?: number; rang?: number }) => (bt && j.jeu === `big-ticket-${BT_EDITION}` ? { ...j, points: bt.pts, rang: bt.rang } : j));
}
