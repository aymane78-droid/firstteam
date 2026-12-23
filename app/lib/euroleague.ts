// Tout ce qui concerne l'EuroLeague sur First Team, partagé entre la pop-up d'arrivée et la section de l'accueil.
// Pour annoncer de nouveaux matchs : modifier MATCHS et MATCHS_FIN, puis passer EUROLEAGUE_POPUP à true.

export type MatchEL = { date: string; jour: string; affiche: string; heure: string; comp: "EuroLeague" | "EuroCup"; iso: string; visuel?: string };

export const MATCHS: MatchEL[] = [
  { date: "11 déc.", jour: "Vendredi", affiche: "Olympiakos – Panathinaïkos", heure: "20h00", comp: "EuroLeague", iso: "2026-12-11T20:00:00+01:00", visuel: "/media/euroleague/matchs/2026-12-11-olympiakos-panathinaikos.jpg" },
];
/** Annonce des prochains matchs dans la rotation des pop-ups : passer à true une fois MATCHS et MATCHS_FIN à jour. */
export const EUROLEAGUE_POPUP = false;
/** Après cette date, l'annonce sort de la rotation des pop-ups et la section annonce « prochains matchs bientôt ». */
export const MATCHS_FIN = new Date("2026-12-11T22:30:00+01:00");

/** Match en direct : pendant ce créneau, la pop-up devient un lecteur YouTube qui lance le live. */
export const LIVE = {
  debut: new Date("2026-12-11T20:00:00+01:00"),
  fin: new Date("2026-12-11T22:10:00+01:00"),
  videoId: "ovo3JSQfrnQ",
  url: "https://www.youtube.com/live/ovo3JSQfrnQ",
  affiche: "Panathinaikos vs Olympiakos",
};

export const PLAYLIST_ELF = "PLI9s14Epw0gI"; // EuroLeague & Friends
export const PLAYLIST_MATCHS = "PLfCQwYExYNoU"; // matchs EuroLeague / EuroCup en live sur First Team

export const YOUTUBE_URL = "https://youtube.com/@firstteam";
export const TWITCH_URL = "https://www.twitch.tv/firstteam101";

// EuroLeague TV : 7 jours d'essai gratuits avec le code
export const ELTV_URL = "https://tv.euroleague.net";
export const ELTV_CODE = "FIRST TEAM";

// EuroLeague Fantasy Challenge : ligue First Team
export const FANTASY_URL = "https://euroleaguefantasy.euroleaguebasketball.net/10/fantasy/2829370/206551"; // lien direct vers la ligue First Team
