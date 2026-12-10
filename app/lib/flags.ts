// Feature flags — passer à true pour réactiver la fonctionnalité
export const TRAVEL_ENABLED = false;
// Quiz de la soirée (page /quiz + /quiz/classement). Passer à false après l'événement.
export const QUIZ_ENABLED = true;
// Page concours Tatum 5 (/tatum5). Passer à false à la fin du concours.
export const TATUM5_ENABLED = true;
export const SHOP_ENABLED = true; // false = page Shop masquée partout (menu, accueil, footer, sitemap) et /shop renvoie vers l'accueil
// Espace « Mon compte » (/compte) : false = page accessible par son adresse mais pas liée dans le menu, non indexée.
export const COMPTE_PUBLIC = false;
