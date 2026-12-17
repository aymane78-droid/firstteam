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
