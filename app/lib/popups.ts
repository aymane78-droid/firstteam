// Rotation des pop-ups d'arrivée : une seule pop-up par visite, la suivante à la visite d'après.
// Chaque pop-up a sa période : en dehors, elle sort toute seule de la rotation.
// Pour ajouter / retirer une pop-up : modifier POPUPS (l'ordre = l'ordre de passage).
import { noelActif } from "./noel";
import { BT_FERMETURE, btOuvert } from "./big-ticket";
import { MATCHS_FIN, EUROLEAGUE_POPUP } from "./euroleague";
import { TATUM5_ENABLED } from "./flags";
import { CANDIDATURES_FIN } from "../tatum5/finalistes";

/** Épisode 2 des 10 ans (théâtre) : réservation sur BilletReduc. */
export const EPISODE2 = {
  public: true,
  fin: new Date("2027-03-26T21:00:00+01:00"), // début du spectacle : la pop-up s'arrête
  url: "https://www.billetreduc.com/spectacle/viens-defier-first-team-423185?pt=1",
  date: "Vendredi 26 mars 2027 · 21h",
  lieu: "Le République · Paris",
  affiche: "/media/dix-ans/episode-2-affiche.jpg", // affiche officielle « Viens défier First Team · Round 2 »
};

export type PopupId = "noel" | "big-ticket" | "tatum5" | "episode2" | "euroleague";

export const POPUPS: { id: PopupId; nom: string; actif: (now: number) => boolean; pagesSans?: string[] }[] = [
  { id: "noel", nom: "Packs de Noël", actif: (now) => noelActif(now), pagesSans: ["/shop"] },
  { id: "big-ticket", nom: "Big Ticket", actif: (now) => btOuvert(now) && now < +BT_FERMETURE },
  { id: "tatum5", nom: "Concours Tatum 5 · voyage à San Antonio", actif: (now) => TATUM5_ENABLED && now < +CANDIDATURES_FIN, pagesSans: ["/tatum5"] },
  { id: "episode2", nom: "Épisode 2 des 10 ans", actif: (now) => EPISODE2.public && now < +EPISODE2.fin },
  { id: "euroleague", nom: "Prochains matchs EuroLeague", actif: (now) => EUROLEAGUE_POPUP && now <= +MATCHS_FIN },
];

/** Pages où aucune pop-up ne s'ouvre. */
export const PAGES_SANS_POPUP = ["/quiz", "/tombola", "/compte", "/admin", "/big-ticket"];
