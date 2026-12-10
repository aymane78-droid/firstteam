"use client";
// Section « EuroLeague sur First Team » de l'accueil, version condensée (ancre #euroleague, liée depuis la pop-up des matchs) :
// EuroLeague & Friends jouable sur le site, les matchs du mois (vignettes officielles), puis EuroLeague TV et Fantasy.
import { useEffect, useState } from "react";
import { fetchPlaylistVideos } from "../lib/youtube";
import type { YTVideo } from "../lib/youtube";
import {
  MATCHS, MATCHS_FIN, PLAYLIST_ELF, PLAYLIST_MATCHS, YOUTUBE_URL, TWITCH_URL,
  ELTV_URL, ELTV_CODE, FANTASY_URL,
} from "../lib/euroleague";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const ORANGE = "#FF6A13"; // orange EuroLeague & Friends
const BLUE = "#2B3BE0";
const BLACK = "#0A0A0A";
const EYEBROW: React.CSSProperties = { ...MANROPE(800), fontSize: 10, letterSpacing: 2.5, textTransform: "uppercase" };
const CARTE_TITRE: React.CSSProperties = { ...ANTON, fontSize: 28, lineHeight: 0.98, textTransform: "uppercase", margin: "8px 0 12px" };

function Play({ size = 64 }: { size?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: "50%", background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 8px rgba(255,106,19,0.18)" }}>
      <svg width={size * 0.36} height={size * 0.36} viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg>
    </span>
  );
}

/* ---------- EuroLeague & Friends : lecteur + 4 dernières émissions ---------- */
function Emissions() {
  const [eps, setEps] = useState<YTVideo[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [sel, setSel] = useState(0);
  const [lecture, setLecture] = useState(false);

  useEffect(() => {
    fetchPlaylistVideos(PLAYLIST_ELF, 5).then((v) => (v.length ? setEps(v) : setErreur(true))).catch(() => setErreur(true));
  }, []);

  const cadre: React.CSSProperties = { position: "relative", aspectRatio: "16 / 9", borderRadius: 8, overflow: "hidden", background: "#000" };

  if (erreur) {
    return (
      <div style={cadre}>
        <iframe src={`https://www.youtube.com/embed/videoseries?list=${PLAYLIST_ELF}&rel=0`} title="EuroLeague & Friends"
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} />
      </div>
    );
  }

  const v = eps?.[sel];
  return (
    <div className="el-player-grid" style={{ display: "grid", gridTemplateColumns: "1.9fr 1fr", gap: 12, alignItems: "start" }}>
      <div style={cadre}>
        {v && lecture ? (
          <iframe key={v.id} src={`https://www.youtube.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`} title={v.title}
            allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} />
        ) : v ? (
          <button type="button" onClick={() => setLecture(true)} aria-label={`Lire : ${v.title}`}
            style={{ position: "absolute", inset: 0, border: "none", padding: 0, cursor: "pointer", background: "#000" }}>
            <img src={v.thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <span style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Play size={68} />
            </span>
          </button>
        ) : (
          <div style={{ position: "absolute", inset: 0, background: "#151515" }} />
        )}
      </div>

      <div className="el-ep-list" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {(eps ?? Array.from({ length: 4 }, () => null)).slice(0, 4).map((e, i) => (
          <button key={e?.id ?? i} type="button" disabled={!e}
            onClick={() => { setSel(i); setLecture(true); }}
            className="el-ep"
            style={{ display: "grid", gridTemplateColumns: "112px 1fr", gap: 10, alignItems: "center", textAlign: "left", padding: 6, borderRadius: 6, cursor: e ? "pointer" : "default",
              border: "none", background: i === sel && e ? "rgba(255,106,19,0.14)" : "rgba(255,255,255,0.04)", boxShadow: i === sel && e ? `inset 3px 0 0 ${ORANGE}` : "none" }}>
            <span style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 4, overflow: "hidden", background: "#1a1a1a", display: "block" }}>
              {e && <img src={e.thumbnail} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
            </span>
            <span style={{ ...MANROPE(700), fontSize: 12, lineHeight: 1.35, color: i === sel ? "#fff" : "rgba(255,255,255,0.75)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {e?.title ?? ""}
            </span>
          </button>
        ))}
        <a href={`https://www.youtube.com/playlist?list=${PLAYLIST_ELF}`} target="_blank" rel="noopener noreferrer" className="el-ep-more"
          style={{ ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.6)", textDecoration: "underline", textUnderlineOffset: 4, marginTop: 4, alignSelf: "flex-start" }}>
          Toutes les émissions ↗
        </a>
      </div>
    </div>
  );
}

/* ---------- Section complète ---------- */
export default function EuroLeagueSection() {
  const [now, setNow] = useState<number | null>(null);
  const [copie, setCopie] = useState(false);
  useEffect(() => setNow(Date.now()), []);
  const matchsActifs = now !== null && now < +MATCHS_FIN;

  const copier = async () => {
    try { await navigator.clipboard.writeText(ELTV_CODE); setCopie(true); setTimeout(() => setCopie(false), 2000); } catch { /* rien */ }
  };

  return (
    <section id="euroleague" className="el-sec" style={{ background: BLACK, color: "#fff", scrollMarginTop: 70, padding: "72px 40px 88px", borderTop: "1px solid #1a1a1a", position: "relative", overflow: "hidden" }}>
      {/* Terrain en fond, discret, derrière l'en-tête */}
      <div aria-hidden style={{ position: "absolute", inset: "0 0 auto 0", height: 360, backgroundImage: "url(/media/euroleague/terrain.jpg)", backgroundSize: "cover", backgroundPosition: "center", opacity: 0.35,
        maskImage: "linear-gradient(to bottom, #000 30%, transparent)", WebkitMaskImage: "linear-gradient(to bottom, #000 30%, transparent)" }} />

      <div style={{ position: "relative", maxWidth: 1200, margin: "0 auto" }}>
        {/* En-tête compact */}
        <div className="el-head" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 36, alignItems: "center", marginBottom: 32 }}>
          <img src="/media/euroleague/elaf-made-in-france.png" alt="EuroLeague & Friends · Made in France" width={386} height={100}
            style={{ width: 250, height: "auto", display: "block" }} />
          <div>
            <h2 style={{ ...ANTON, fontSize: "clamp(30px, 3.6vw, 48px)", lineHeight: 0.95, textTransform: "uppercase", marginBottom: 10 }}>
              Notre rendez-vous <span style={{ color: ORANGE }}>EuroLeague</span>
            </h2>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,0.78)", maxWidth: 640 }}>
              Deux émissions par mois sur un sujet qui fait débat dans la saison d&apos;EuroLeague, avec des highlights, des top 10 et les rendez-vous du mois.
            </p>
          </div>
        </div>

        <Emissions />

        {/* Les matchs du mois : vignettes officielles */}
        <div className="el-matchs" style={{ display: "grid", gridTemplateColumns: matchsActifs ? `0.75fr ${"1.125fr ".repeat(MATCHS.length).trim()}` : "1fr", gap: 12, marginTop: 28, background: "#161616", borderRadius: 10, padding: 14, alignItems: "stretch" }}>
          <div style={{ padding: "10px 8px 6px", display: "flex", flexDirection: "column" }}>
            <span style={{ ...EYEBROW, color: "#FED000" }}>· En live et gratuit</span>
            <h3 style={CARTE_TITRE}>Les matchs du mois</h3>
            <p style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.55, color: "rgba(255,255,255,0.7)", marginBottom: 16 }}>
              {matchsActifs
                ? "EuroLeague et EuroCup commentés par First Team, en live et gratuitement."
                : "Des matchs d'EuroLeague et d'EuroCup commentés par First Team, en live et gratuitement. Les prochains arrivent très vite."}
            </p>
            <div style={{ flex: 1 }} />
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn-red" style={{ fontSize: 13, padding: "10px 16px" }}>YouTube ↗</a>
              <a href={TWITCH_URL} target="_blank" rel="noopener noreferrer" className="pill-btn" style={{ fontSize: 13, padding: "10px 16px", background: "#9146FF", color: "#fff" }}>Twitch ↗</a>
              <a href={`https://www.youtube.com/playlist?list=${PLAYLIST_MATCHS}`} target="_blank" rel="noopener noreferrer" style={{ ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.65)", textDecoration: "underline", textUnderlineOffset: 4, marginLeft: 4 }}>
                Replays ↗
              </a>
            </div>
          </div>
          {matchsActifs && MATCHS.map((m) => {
            const fini = now !== null && now > new Date(m.iso).getTime() + 2.5 * 3_600_000;
            return (
              <a key={m.affiche} href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="el-match"
                style={{ display: "block", color: "#fff", textDecoration: "none", opacity: fini ? 0.45 : 1 }}>
                <span style={{ display: "block", position: "relative", aspectRatio: "16 / 9", borderRadius: 6, overflow: "hidden", background: "#000" }}>
                  {m.visuel && <img src={m.visuel} alt={`${m.affiche}, ${m.comp}, ${m.jour} ${m.date} à ${m.heure}, en live sur First Team`} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                  {fini && <span style={{ position: "absolute", top: 10, left: 10, ...EYEBROW, background: "rgba(0,0,0,0.7)", padding: "6px 8px", borderRadius: 4 }}>Terminé</span>}
                </span>
                <span style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 10, padding: "0 2px" }}>
                  <span style={{ ...ANTON, fontSize: 18, color: "#FED000", whiteSpace: "nowrap" }}>{m.date}</span>
                  <span style={{ ...ANTON, fontSize: 16, textTransform: "uppercase", lineHeight: 1.1 }}>{m.affiche}</span>
                  <span style={{ ...MANROPE(600), fontSize: 12, color: "rgba(255,255,255,0.6)", marginLeft: "auto", whiteSpace: "nowrap", paddingLeft: 8, borderLeft: `3px solid ${m.comp === "EuroLeague" ? ORANGE : BLUE}` }}>{m.comp} · {m.heure}</span>
                </span>
              </a>
            );
          })}
        </div>

        {/* EuroLeague TV + Fantasy */}
        <div className="el-cards" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 12 }}>
          {/* EuroLeague TV */}
          <div style={{ background: "#FED000", color: BLACK, borderRadius: 10, padding: "24px 22px 22px", display: "flex", flexDirection: "column" }}>
            <span style={EYEBROW}>· EuroLeague TV</span>
            <h3 style={CARTE_TITRE}>7 jours d&apos;essai gratuits</h3>
            <p style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.5, color: "rgba(0,0,0,0.75)", marginBottom: 14 }}>
              Tous les matchs en live et en replay. Entre ce code au moment de t&apos;abonner :
            </p>
            <button type="button" onClick={copier}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, background: "rgba(255,255,255,0.4)", border: `2px dashed ${BLACK}`, borderRadius: 8, padding: "10px 14px", cursor: "pointer", color: BLACK, marginBottom: 16 }}>
              <span style={{ ...ANTON, fontSize: 28, lineHeight: 1, letterSpacing: 1 }}>{ELTV_CODE}</span>
              <span style={{ ...MANROPE(800), fontSize: 12 }}>{copie ? "Copié ✓" : "Copier"}</span>
            </button>
            <div style={{ flex: 1 }} />
            <a href={ELTV_URL} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn-black" style={{ justifyContent: "center", padding: "13px 18px", fontSize: 14 }}>
              Essayer EuroLeague TV ↗
            </a>
          </div>

          {/* Fantasy */}
          <div style={{ background: "#fff", color: BLACK, borderRadius: 10, padding: "24px 22px 22px", display: "flex", flexDirection: "column", boxShadow: `inset 0 6px 0 ${ORANGE}` }}>
            <span style={{ ...EYEBROW, color: "#C93E00" }}>· EuroLeague Fantasy</span>
            <h3 style={CARTE_TITRE}>La ligue First Team</h3>
            <div style={{ ...MANROPE(600), fontSize: 13, lineHeight: 1.45, color: "rgba(0,0,0,0.8)", display: "grid", gap: 6, marginBottom: 16 }}>
              <div><strong style={{ color: "#C93E00" }}>Chaque mois</strong> · 2 places pour un match d&apos;EuroLeague au choix</div>
              <div><strong style={{ color: "#C93E00" }}>1er</strong> · 2 places pour le Final Four 2028</div>
              <div><strong style={{ color: "#C93E00" }}>2e</strong> · 2 places pour un match au choix + 1 maillot officiel</div>
              <div><strong style={{ color: "#C93E00" }}>3e</strong> · 1 an d&apos;EuroLeague TV (saison 2027-2028)</div>
            </div>
            <div style={{ flex: 1 }} />
            <a href={FANTASY_URL} target="_blank" rel="noopener noreferrer" className="pill-btn" style={{ justifyContent: "center", padding: "13px 18px", fontSize: 14, background: ORANGE, color: "#fff" }}>
              Rejoindre la ligue ↗
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .el-ep:hover { background: rgba(255,255,255,0.09) !important; }
        .el-match img { transition: transform .3s ease; }
        .el-match:hover img { transform: scale(1.03); }
        @media (max-width: 1024px) {
          .el-matchs { grid-template-columns: 1fr 1fr !important; }
          .el-matchs > div:first-child { grid-column: 1 / -1; }
        }
        @media (max-width: 900px) {
          .el-player-grid { grid-template-columns: 1fr !important; }
          .el-ep-list { flex-direction: row !important; overflow-x: auto; padding-bottom: 4px; }
          .el-ep { grid-template-columns: 1fr !important; flex: 0 0 180px; align-content: start; }
          .el-ep-more { align-self: center !important; white-space: nowrap; padding: 0 8px; }
        }
        @media (max-width: 768px) {
          .el-sec { padding: 48px 16px 60px !important; }
          .el-head { grid-template-columns: 1fr !important; gap: 18px !important; }
          .el-head img { width: 200px !important; }
          .el-cards, .el-matchs { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
