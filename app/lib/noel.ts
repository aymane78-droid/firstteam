// Offre de Noël : packs « place pour les 10 ans de First Team + merch ».
// Utilisé par la pop-up d'arrivée (NoelPopup) et l'encadré de la page Shop (NoelPacks).
//
// Les packs sont des produits Shopify : il suffit de les créer avec exactement ces handles (l'URL du produit).
// Tant qu'un produit n'existe pas (ou n'est pas en vente), son bouton affiche « Bientôt disponible ».
// Les produits dont le handle commence par « pack-noel » sont retirés de la grille du Shop (ils ont leur encadré).

/** Période de l'offre (heure de Paris). En dehors, la pop-up et l'encadré disparaissent d'eux-mêmes. */
export const NOEL_DEBUT = new Date("2026-12-10T00:00:00+01:00");
export const NOEL_FIN = new Date("2026-12-26T00:00:00+01:00"); // jusqu'au 25 décembre inclus

export const NOEL_TITRE = "Nos packs de Noël";
export const NOEL_EVENT = "L'épisode 2 des 10 ans de First Team, en live avec vous au théâtre, se tiendra le 26 mars à 21h au République.";
/** Illustration de la soirée : le ticket (rendu numérique propre, 26 mars 2027 · 21h00 · Le République). */
export const NOEL_TICKET = "/media/shop/noel/ticket-10-ans.png";

export const PACK_PREFIXE = "pack-noel";

export type ElementPack = { label: string; img: string | null; cover?: boolean };
export type Pack = { handle: string; nom: string; prix: number; elements: ElementPack[] };

// Visuels sur fond blanc (la place : partie gauche du ticket). casquette : détourée par IA (SAM) d’une photo mannequin.
const CASQUETTE: ElementPack = { label: "Casquette", img: "/media/shop/noel/casquette.png" };
const TEE: ElementPack = { label: "Tee", img: "/media/shop/noel/tee.jpg" };
const PLACE: ElementPack = { label: "Place", img: "/media/shop/noel/ticket-carre.jpg", cover: true };

export const PACKS: Pack[] = [
  { handle: "pack-noel-casquette-place", nom: "Casquette + place", prix: 49, elements: [CASQUETTE, PLACE] },
  { handle: "pack-noel-casquette-tee-place", nom: "Casquette + tee + place", prix: 79, elements: [CASQUETTE, TEE, PLACE] },
];

/** Interrupteur : false = offre privée (visible seulement via l'aperçu /shop/apercu-noel?k=…). Passer à true au lancement. */
export const NOEL_PUBLIC = false;

export const noelActif = (now: number) => NOEL_PUBLIC && now >= +NOEL_DEBUT && now < +NOEL_FIN;
