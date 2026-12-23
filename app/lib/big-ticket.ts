// Big Ticket · Christmas Edition : les 5 matchs de Noël, le barème et la fermeture.
// Partagé par la page (/big-ticket), l'API d'enregistrement et, plus tard, le calcul des points.

export const BT_EDITION = "noel-2026";
export const BT_TITRE = "Big Ticket · Christmas Edition";
/** Tout se verrouille au premier coup d'envoi (heure de Paris). */
export const BT_FERMETURE = new Date("2026-12-25T18:00:00+01:00");
/** Ouverture publique programmée : avant, la page n'est visible qu'avec le lien privé (?k=…). */
export const BT_OUVERTURE = new Date("2026-12-17T18:00:00+01:00");
/** Interrupteur général : false = page toujours privée, quelle que soit l'heure. */
export const BT_PUBLIC = true;
export const btOuvert = (now: number) => BT_PUBLIC && now >= +BT_OUVERTURE;

export const BAREME = { vainqueur: 10, marqueur: 15, autre: 25, sansFaute: 30 };

export type Joueur = { court: string; nom: string };
export type Match = { id: string; titre: string; date: string; couleur: string; ext: string; dom: string; joueurs: Joueur[] };

const j = (nom: string, court?: string): Joueur => ({ nom, court: court ?? nom.replace(/^(\S)\S*\s/, "$1. ") });

export const MATCHS: Match[] = [
  { id: "sas-nyk", titre: "Revanche des finales", date: "25 déc · 18:00", couleur: "#E8572A", ext: "San Antonio", dom: "New York",
    joueurs: [j("Victor Wembanyama"), j("Jalen Brunson"), j("De'Aaron Fox"), j("Karl-Anthony Towns", "K.-A. Towns")] },
  { id: "mia-bos", titre: "Le Choc de l'Est", date: "25 déc · 20:30", couleur: "#FE0000", ext: "Miami", dom: "Boston",
    joueurs: [j("Giannis Antetokounmpo"), j("Jayson Tatum"), j("Bam Adebayo"), j("Paul George")] },
  { id: "phi-lal", titre: "Luka retrouve LeBron", date: "25 déc · 23:00", couleur: "#FED000", ext: "Philadelphie", dom: "Los Angeles L",
    joueurs: [j("Luka Dončić"), j("Tyrese Maxey"), j("Austin Reaves"), j("Joel Embiid")] },
  { id: "okc-min", titre: "Le Choc de l'Ouest", date: "26 déc · 02:00", couleur: "#002EFE", ext: "Oklahoma City", dom: "Minnesota",
    joueurs: [j("Shai Gilgeous-Alexander", "S. Gilgeous-Alexander"), j("Anthony Edwards"), j("Jalen Williams"), j("LaMelo Ball")] },
  { id: "den-gsw", titre: "Jokić vs Curry", date: "26 déc · 04:30", couleur: "#F5F5F5", ext: "Denver", dom: "San Francisco",
    joueurs: [j("Nikola Jokić"), j("Stephen Curry"), j("Jamal Murray"), j("Jimmy Butler")] },
];

/** Un prono : v = 0 (extérieur) / 1 (domicile) ; m = index du joueur, 4 = « Autre » (avec son nom dans a). */
export type Prono = { v?: 0 | 1; m?: number; a?: string };
export type Pronos = Record<string, Prono>;

export const AUTRE = 4;
export const complet = (p?: Prono) => !!p && (p.v === 0 || p.v === 1) && typeof p.m === "number" && (p.m !== AUTRE || !!p.a?.trim());

/** Points maximum possibles avec ces pronos (si tout est juste). */
export function pointsPossibles(p: Pronos) {
  let n = 0, vainqueurs = 0;
  for (const m of MATCHS) {
    const x = p[m.id];
    if (x?.v === 0 || x?.v === 1) { n += BAREME.vainqueur; vainqueurs++; }
    if (typeof x?.m === "number") n += x.m === AUTRE ? (x.a?.trim() ? BAREME.autre : 0) : BAREME.marqueur;
  }
  return n + (vainqueurs === MATCHS.length ? BAREME.sansFaute : 0);
}

/** Nettoie des pronos reçus (API) : seulement les matchs connus et des valeurs valides. */
export function nettoyer(brut: unknown): Pronos {
  const out: Pronos = {};
  if (!brut || typeof brut !== "object") return out;
  for (const m of MATCHS) {
    const x = (brut as Record<string, unknown>)[m.id] as Record<string, unknown> | undefined;
    if (!x || typeof x !== "object") continue;
    const p: Prono = {};
    if (x.v === 0 || x.v === 1) p.v = x.v;
    if (typeof x.m === "number" && Number.isInteger(x.m) && x.m >= 0 && x.m <= AUTRE) p.m = x.m;
    if (p.m === AUTRE && typeof x.a === "string") p.a = x.a.trim().slice(0, 40);
    if (p.v !== undefined || p.m !== undefined) out[m.id] = p;
  }
  return out;
}

/* ---------- Résultats et points (après la soirée) ---------- */

/** Publication automatique des résultats et du classement (heure de Paris), si les résultats sont saisis. */
export const BT_RESULTATS = new Date("2026-12-26T08:00:00+01:00");

/** Résultat officiel d'un match : v = vainqueur (0 ext / 1 dom), m = meilleur(s) marqueur(s) (noms complets, plusieurs si égalité),
 *  acceptes = réponses « Autre » validées à la main dans l'admin (écrites telles que les joueurs les ont tapées). */
export type Resultat = { v: 0 | 1; m: string[]; acceptes?: string[] };
export type Resultats = Record<string, Resultat>;

export const resultatsComplets = (r: Resultats | null | undefined): r is Resultats =>
  !!r && MATCHS.every((m) => (r[m.id]?.v === 0 || r[m.id]?.v === 1) && (r[m.id]?.m?.length ?? 0) > 0);

/** Pour comparer des noms : sans accents, minuscules, lettres seulement. */
export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z]/g, "");

/** Meilleurs marqueurs du match qui ne font pas partie des 4 joueurs proposés. */
export const autresMarqueurs = (m: Match, r: Resultat) => r.m.filter((n) => !m.joueurs.some((j) => norm(j.nom) === norm(n)));

/** Une réponse « Autre » est juste si elle désigne un meilleur marqueur hors des 4 proposés
 *  (nom complet, ou nom de famille d'au moins 3 lettres), ou si elle a été validée dans l'admin. */
export function autreJuste(m: Match, r: Resultat, tape?: string) {
  const t = norm(tape ?? "");
  if (t.length < 3) return false;
  if (r.acceptes?.some((a) => norm(a) === t)) return true;
  return autresMarqueurs(m, r).some((n) => {
    const complet_ = norm(n);
    const nom = norm(n.trim().split(/\s+/).slice(1).join(" ")) || complet_; // nom de famille
    return t === complet_ || (nom.length >= 3 && t.endsWith(nom)); // « Jaylen Brown », « J. Brown », « Brown »
  });
}

export type DetailMatch = { v: boolean | null; m: boolean | null; pts: number };
export type Score = { pts: number; marqueurs: number; vainqueurs: number; sansFaute: boolean; matchs: Record<string, DetailMatch> };

/** Points d'un Big Ticket selon le barème (règlement, article 5). */
export function score(p: Pronos, r: Resultats): Score {
  const s: Score = { pts: 0, marqueurs: 0, vainqueurs: 0, sansFaute: false, matchs: {} };
  for (const m of MATCHS) {
    const x = p[m.id] ?? {}, res = r[m.id];
    const d: DetailMatch = { v: null, m: null, pts: 0 };
    if (res) {
      if (x.v === 0 || x.v === 1) { d.v = x.v === res.v; if (d.v) { d.pts += BAREME.vainqueur; s.vainqueurs++; } }
      if (typeof x.m === "number") {
        if (x.m === AUTRE) { d.m = autreJuste(m, res, x.a); if (d.m) d.pts += BAREME.autre; }
        else { d.m = res.m.some((n) => norm(n) === norm(m.joueurs[x.m!]?.nom ?? "")); if (d.m) d.pts += BAREME.marqueur; }
        if (d.m) s.marqueurs++;
      }
    }
    s.pts += d.pts;
    s.matchs[m.id] = d;
  }
  if (s.vainqueurs === MATCHS.length) { s.sansFaute = true; s.pts += BAREME.sansFaute; }
  return s;
}

/** Ordre du classement (règlement, article 6) : points, puis meilleurs marqueurs, puis vainqueurs, puis dernier enregistrement le plus tôt. */
export const ordreClassement = (a: { pts: number; marqueurs: number; vainqueurs: number; maj: string }, b: typeof a) =>
  b.pts - a.pts || b.marqueurs - a.marqueurs || b.vainqueurs - a.vainqueurs || a.maj.localeCompare(b.maj);

/** Nettoie des résultats saisis dans l'admin. */
export function nettoyerResultats(brut: unknown): Resultats {
  const out: Resultats = {};
  if (!brut || typeof brut !== "object") return out;
  for (const m of MATCHS) {
    const x = (brut as Record<string, unknown>)[m.id] as Record<string, unknown> | undefined;
    if (!x || (x.v !== 0 && x.v !== 1)) continue;
    const liste = (v: unknown) => (Array.isArray(v) ? v : []).filter((n): n is string => typeof n === "string").map((n) => n.trim().slice(0, 40)).filter(Boolean).slice(0, 10);
    out[m.id] = { v: x.v, m: liste(x.m), acceptes: liste(x.acceptes) };
  }
  return out;
}
