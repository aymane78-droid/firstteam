// Offre de Noël : packs « place pour les 10 ans de First Team + ta pièce de la capsule ».
// Utilisé par la pop-up d'arrivée (NoelPopup, dans la rotation PopupTournante) et l'encadré de la page Shop (NoelPacks).
//
// Les packs sont des produits Shopify : il suffit de les créer avec exactement ces handles (l'URL du produit).
// Tant qu'un produit n'existe pas (ou n'est pas en vente), son bouton affiche « Bientôt disponible ».
// Les produits dont le handle commence par « pack- » sont retirés de la grille du Shop (ils ont leur encadré).

/** Période de l'offre (heure de Paris). En dehors, la pop-up et l'encadré disparaissent d'eux-mêmes. */
export const NOEL_DEBUT = new Date("2026-12-17T18:00:00+01:00"); // lancement programmé : jeudi 17 décembre, 18h00
export const NOEL_FIN = new Date("2027-01-01T00:01:00+01:00"); // jusqu'au 31 décembre inclus : tout disparaît le 1er janvier à 00h01

export const NOEL_TITRE = "Nos packs de Noël";
export const NOEL_EVENT = "L'épisode 2 des 10 ans de First Team, en live avec vous au théâtre, se tiendra le 26 mars à 21h au République.";
/** Illustration de la soirée : le ticket (rendu numérique propre, 26 mars 2027 · 21h00 · Le République). */
export const NOEL_TICKET = "/media/shop/noel/ticket-10-ans.png";

/** Photo de la 1re soirée des 10 ans (sur scène), illustration de l'encadré et de la pop-up. */
export const NOEL_PHOTO = "/media/shop/noel/soiree-10-ans.jpg";

export const PACK_PREFIXE = "pack-"; // tout produit Shopify dont le handle commence par « pack- » est retiré de la grille

export type ElementPack = { label: string; img: string | null; cover?: boolean; detail: string; valeur: number };
export type Pack = { handle: string; nom: string; prix: number; elements: ElementPack[] };

// Visuels sur fond blanc (la place : partie gauche du ticket). casquette : détourée par IA (SAM) d’une photo mannequin.
const CASQUETTE: ElementPack = { label: "Casquette", img: "/media/shop/noel/casquette.png", detail: "Casquette capsule 10 ans", valeur: 35 };
const TEE: ElementPack = { label: "Tee", img: "/media/shop/noel/tee.jpg", detail: "Tee capsule 10 ans, taille au choix", valeur: 39 };
const PLACE: ElementPack = { label: "Place", img: "/media/shop/noel/ticket-carre.jpg", cover: true, detail: "1 place pour la soirée des 10 ans · 26 mars, 21h, Le République", valeur: 25 };

export const PACKS: Pack[] = [
  { handle: "pack-casquette-place-la-soiree-des-10-ans", nom: "Casquette + place", prix: 49, elements: [CASQUETTE, PLACE] },
  { handle: "pack-tee-casquette-place-la-soiree-des-10-ans", nom: "Casquette + tee + place", prix: 79, elements: [CASQUETTE, TEE, PLACE] },
];

/** Valeur des éléments achetés séparément (prix du Shop + place à 25 €). */
export const valeurPack = (p: Pack) => p.elements.reduce((t, e) => t + e.valeur, 0);

/** Interrupteur : false = offre privée (visible seulement via l'aperçu /shop/apercu-noel?k=…). Passer à true au lancement. */
export const NOEL_PUBLIC = true;

export const noelActif = (now: number) => NOEL_PUBLIC && now >= +NOEL_DEBUT && now < +NOEL_FIN;
