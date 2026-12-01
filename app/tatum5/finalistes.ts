// Vote communautaire Tatum 5 : les 10 paires finalistes et le calendrier du vote.
//
// Pour remplir une paire : mettre les photos dans public/media/tatum5/finalistes/ (ex. 01-1.jpg, 01-2.jpg…),
// puis compléter l'entrée ci-dessous. Tant que `photos` est vide, le carrousel affiche « Photo à venir ».
// L'`id` ne doit plus changer une fois le vote ouvert (c'est lui qui compte les votes).

export type Finaliste = {
  id: string; // "01" … "10"
  nom: string; // nom donné à la paire
  createur: string; // prénom + initiale du nom
  insta?: string; // pseudo Instagram sans @, facultatif
  ville?: string;
  histoire: string; // l'histoire / l'hommage raconté dans la candidature
  photos: { src: string; alt: string }[]; // différents angles de la paire
};

const A_VENIR = "L'histoire de la paire, ou l'hommage qu'elle rend, telle que son créateur l'a racontée dans sa candidature. Deux ou trois phrases suffisent, on garde ses mots.";

export const FINALISTES: Finaliste[] = Array.from({ length: 10 }, (_, i) => {
  const id = String(i + 1).padStart(2, "0");
  return { id, nom: `Nom de la paire ${id}`, createur: "Prénom N.", insta: "pseudo", ville: "Ville", histoire: A_VENIR, photos: [] };
});

// Calendrier (heure de Paris, UTC+1 en janvier)
export const CANDIDATURES_FIN = new Date("2027-01-04T00:00:00+01:00");
export const VOTE_DEBUT = new Date("2027-01-06T00:00:00+01:00");
export const VOTE_FIN = new Date("2027-01-14T00:00:00+01:00"); // le 13 janvier à 23h59 inclus
export const ANNONCE = new Date("2027-01-15T00:00:00+01:00");

/** Id de la paire gagnante, à remplir le 15 janvier pour la mettre en avant. */
export const GAGNANT_ID: string | null = null;

export type Phase = "candidatures" | "attente" | "vote" | "clos" | "annonce";

export function phaseDu(now: number): Phase {
  if (now < CANDIDATURES_FIN.getTime()) return "candidatures";
  if (now < VOTE_DEBUT.getTime()) return "attente";
  if (now < VOTE_FIN.getTime()) return "vote";
  if (now < ANNONCE.getTime() || !GAGNANT_ID) return "clos";
  return "annonce";
}
