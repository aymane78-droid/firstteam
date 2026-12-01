"use client";
// Section « EuroLeague sur First Team » de l'accueil (ancre #euroleague, liée depuis la pop-up des matchs) :
// EuroLeague & Friends (émissions jouables sur le site), matchs du mois en live, EuroLeague TV, Fantasy.
import { useEffect, useState } from "react";
import { fetchPlaylistVideos } from "../lib/youtube";
import type { YTVideo } from "../lib/youtube";
import { VideoModal } from "./VideoModal";
import {
  MATCHS, MATCHS_FIN, PLAYLIST_ELF, PLAYLIST_MATCHS, YOUTUBE_URL, TWITCH_URL,
  ELTV_URL, ELTV_CODE, FANTASY_URL, FANTASY_CODE,
} from "../lib/euroleague";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const ORANGE = "#FF6A13"; // orange EuroLeague & Friends
const BLACK = "#0A0A0A";
const EYEBROW: React.CSSProperties = { ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase" };

function Play({ size = 64 }: { size?: number }) {
  return (
    <span style={{ width: size, height: size, borderRadius: "50%", background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 10px rgba(255,106,19,0.18)" }}>
      <svg width={size * 0.36} height={size * 0.36} viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg>
    </span>
  );
}

function CodeACopier({ code, fond, texte }: { code: string; fond: string; texte: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <button type="button"
      onClick={async () => { try { await navigator.clipboard.writeText(code); setCopie(true); setTimeout(() => setCopie(false), 2000); } catch { /* rien */ } }}
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, width: "100%", background: fond, color: texte, border: `2px dashed ${texte}`, borderRadius: 8, padding: "14px 18px", cursor: "pointer", textAlign: "left" }}>
      <span>
        <span style={{ ...EYEBROW, fontSize: 10, letterSpacing: 2, display: "block", opacity: 0.6, marginBottom: 4 }}>Ton code</span>
        <span style={{ ...ANTON, fontSize: 34, lineHeight: 1, letterSpacing: 1 }}>{code}</span>
      </span>
      <span style={{ ...MANROPE(800), fontSize: 12, whiteSpace: "nowrap" }}>{copie ? "Copié ✓" : "Copier"}</span>
    </button>
  );
}

/* ---------- EuroLeague & Friends : lecteur + liste des émissions ---------- */
function Emissions() {
  const [eps, setEps] = useState<YTVideo[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const [sel, setSel] = useState(0);
  const [lecture, setLecture] = useState(false);

  useEffect(() => {
    fetchPlaylistVideos(PLAYLIST_ELF, 8).then((v) => (v.length ? setEps(v) : setErreur(true))).catch(() => setErreur(true));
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
    <div className="el-player-grid" style={{ display: "grid", gridTemplateColumns: "1.9fr 1fr", gap: 14 }}>
      <div>
        <div style={cadre}>
          {v && lecture ? (
            <iframe key={v.id} src={`https://www.youtube.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1`} title={v.title}
              allow="autoplay; fullscreen; picture-in-picture" allowFullScreen style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: "none" }} />
          ) : v ? (
            <button type="button" onClick={() => setLecture(true)} aria-label={`Lire : ${v.title}`}
              style={{ position: "absolute", inset: 0, border: "none", padding: 0, cursor: "pointer", background: "#000" }}>
              <img src={v.thumbnail} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <span style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.75), rgba(0,0,0,0.1) 55%)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Play size={76} />
              </span>
            </button>
          ) : (
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#141414,#1d1d1d,#141414)" }} />
          )}
        </div>
        {v && (
          <p style={{ ...MANROPE(700), fontSize: 16, lineHeight: 1.4, color: "#fff", marginTop: 14 }}>
            <span style={{ ...EYEBROW, fontSize: 10, color: ORANGE, marginRight: 10 }}>{sel === 0 ? "Dernière émission" : "Émission"}</span>
            {v.title}
          </p>
        )}
      </div>

      <div className="el-ep-list" style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 470, overflowY: "auto", paddingRight: 4 }}>
        {(eps ?? Array.from({ length: 5 }, () => null)).map((e, i) => (
          <button key={e?.id ?? i} type="button" disabled={!e}
            onClick={() => { setSel(i); setLecture(true); }}
            className="el-ep"
            style={{ display: "grid", gridTemplateColumns: "128px 1fr", gap: 12, alignItems: "center", textAlign: "left", padding: 8, borderRadius: 8, cursor: e ? "pointer" : "default",
              border: "none", background: i === sel && e ? "rgba(255,106,19,0.14)" : "rgba(255,255,255,0.04)", boxShadow: i === sel && e ? `inset 3px 0 0 ${ORANGE}` : "none" }}>
            <span style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 4, overflow: "hidden", background: "#1a1a1a", display: "block" }}>
              {e && <img src={e.thumbnail} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
            </span>
            <span style={{ ...MANROPE(700), fontSize: 13, lineHeight: 1.35, color: i === sel ? "#fff" : "rgba(255,255,255,0.78)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {e?.title ?? ""}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- Section complète ---------- */
export default function EuroLeagueSection() {
  const [replays, setReplays] = useState<YTVideo[]>([]);
  const [modal, setModal] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    fetchPlaylistVideos(PLAYLIST_MATCHS, 4).then(setReplays).catch(() => {});
  }, []);

  const matchsActifs = now !== null && now < +MATCHS_FIN;

  return (
    <section id="euroleague" style={{ background: BLACK, color: "#fff", scrollMarginTop: 70 }}>
      {/* Bandeau terrain + présentation */}
      <div style={{ position: "relative", overflow: "hidden", backgroundImage: "url(/media/euroleague/terrain.jpg)", backgroundSize: "cover", backgroundPosition: "center" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(10,10,10,0.92) 0%, rgba(10,10,10,0.75) 45%, rgba(10,10,10,0.25) 100%)" }} />
        <div className="el-hero" style={{ position: "relative", maxWidth: 1200, margin: "0 auto", padding: "84px 40px 76px" }}>
          <img src="/media/euroleague/elaf-made-in-france.png" alt="EuroLeague & Friends · Made in France" width={386} height={100}
            style={{ width: "min(340px, 80vw)", height: "auto", display: "block", marginBottom: 28 }} />
          <span style={{ ...EYEBROW, color: ORANGE }}>· L&apos;EuroLeague sur First Team</span>
          <h2 style={{ ...ANTON, fontSize: "clamp(40px, 6vw, 84px)", lineHeight: 0.92, textTransform: "uppercase", margin: "12px 0 18px", maxWidth: 820 }}>
            Le mag qui fait <span style={{ color: ORANGE }}>débat.</span>
          </h2>
          <p style={{ ...MANROPE(500), fontSize: 17, lineHeight: 1.65, color: "rgba(255,255,255,0.8)", maxWidth: 620 }}>
            Deux émissions par mois, format magazine : on revient sur un sujet qui fait débat dans la saison d&apos;EuroLeague.
            Au programme, des highlights, des top 10, les rendez-vous EuroLeague du mois et bien plus encore.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 24 }}>
            {["2 émissions par mois", "Highlights", "Top 10", "Les RDV du mois"].map((t) => (
              <span key={t} style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", border: "1px solid rgba(255,255,255,0.3)", padding: "9px 14px", borderRadius: 999 }}>{t}</span>
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", height: 4 }}>
        <div style={{ flex: 1, background: "#FE0000" }} /><div style={{ flex: 1, background: "#FED000" }} /><div style={{ flex: 1, background: "#002EFE" }} />
      </div>

      <div className="el-inner" style={{ maxWidth: 1200, margin: "0 auto", padding: "64px 40px 110px" }}>
        {/* Émissions */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
          <h3 style={{ ...ANTON, fontSize: "clamp(28px, 3.4vw, 44px)", textTransform: "uppercase", lineHeight: 1 }}>Les émissions</h3>
          <a href={`https://www.youtube.com/playlist?list=${PLAYLIST_ELF}`} target="_blank" rel="noopener noreferrer" style={{ ...MANROPE(700), fontSize: 13, color: "rgba(255,255,255,0.7)", textDecoration: "underline", textUnderlineOffset: 4 }}>
            Toute la playlist sur YouTube ↗
          </a>
        </div>
        <Emissions />

        {/* Matchs en live et gratuit */}
        <div style={{ marginTop: 80 }}>
          <span style={{ ...EYEBROW, color: "#FED000" }}>· Gratuit et en live sur YouTube et Twitch</span>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", margin: "10px 0 22px" }}>
            <h3 style={{ ...ANTON, fontSize: "clamp(28px, 3.4vw, 44px)", textTransform: "uppercase", lineHeight: 1 }}>
              Les matchs EuroLeague <span style={{ color: "#FED000" }}>&amp; EuroCup</span>
            </h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn-red" style={{ fontSize: 13, padding: "10px 18px" }}>YouTube ↗</a>
              <a href={TWITCH_URL} target="_blank" rel="noopener noreferrer" className="pill-btn" style={{ fontSize: 13, padding: "10px 18px", background: "#9146FF", color: "#fff" }}>Twitch ↗</a>
            </div>
          </div>

          {/* Les 2 matchs du mois */}
          {matchsActifs ? (
            <div className="el-matchs" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 26 }}>
              {MATCHS.map((m) => {
                const fini = now !== null && now > new Date(m.iso).getTime() + 2.5 * 3_600_000;
                const el = m.comp === "EuroLeague";
                return (
                  <div key={m.affiche} style={{ position: "relative", borderRadius: 10, padding: "26px 26px 24px", overflow: "hidden", opacity: fini ? 0.5 : 1,
                    background: el ? `linear-gradient(135deg, ${ORANGE} 0%, #C93E00 100%)` : "linear-gradient(135deg, #1F2BD6 0%, #0B1580 100%)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                      <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 2, textTransform: "uppercase", background: "rgba(0,0,0,0.25)", padding: "7px 10px", borderRadius: 4 }}>{m.comp}</span>
                      <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 2, textTransform: "uppercase" }}>{fini ? "Terminé" : "● Live gratuit"}</span>
                    </div>
                    <div className="el-match-row" style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
                      <div style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
                        <div style={{ ...ANTON, fontSize: 46, lineHeight: 0.9 }}>{m.date}</div>
                        <div style={{ ...MANROPE(700), fontSize: 12, textTransform: "uppercase", letterSpacing: 1, opacity: 0.75, marginTop: 6 }}>{m.jour} · {m.heure}</div>
                      </div>
                      <div style={{ ...ANTON, fontSize: "clamp(24px, 2.6vw, 34px)", lineHeight: 1, textTransform: "uppercase" }}>{m.affiche}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : now !== null ? (
            <p style={{ ...MANROPE(600), fontSize: 15, color: "rgba(255,255,255,0.65)", marginBottom: 26 }}>Les prochains matchs arrivent très vite. En attendant, revivez les derniers :</p>
          ) : null}

          {/* Derniers matchs en replay */}
          {replays.length > 0 && (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, gap: 12, flexWrap: "wrap" }}>
                <span style={{ ...EYEBROW, fontSize: 10, color: "rgba(255,255,255,0.5)" }}>Les derniers matchs en replay</span>
                <a href={`https://www.youtube.com/playlist?list=${PLAYLIST_MATCHS}`} target="_blank" rel="noopener noreferrer" style={{ ...MANROPE(700), fontSize: 13, color: "rgba(255,255,255,0.7)", textDecoration: "underline", textUnderlineOffset: 4 }}>
                  Tous les matchs ↗
                </a>
              </div>
              <div className="el-replays" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
                {replays.map((r) => (
                  <button key={r.id} type="button" onClick={() => setModal(r.id)} style={{ border: "none", padding: 0, background: "none", cursor: "pointer", textAlign: "left", color: "#fff" }}>
                    <span style={{ position: "relative", display: "block", aspectRatio: "16 / 9", borderRadius: 6, overflow: "hidden", background: "#1a1a1a" }}>
                      <img src={r.thumbnail} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                      <span style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.2)" }}><Play size={36} /></span>
                    </span>
                    <span style={{ ...MANROPE(700), fontSize: 12, lineHeight: 1.35, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", marginTop: 8, color: "rgba(255,255,255,0.8)" }}>{r.title}</span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* EuroLeague TV + Fantasy */}
        <div className="el-promos" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 80 }}>
          {/* EuroLeague TV */}
          <div style={{ background: "#FED000", color: BLACK, borderRadius: 10, padding: "34px 32px 32px", display: "flex", flexDirection: "column" }}>
            <span style={{ ...EYEBROW }}>· EuroLeague TV</span>
            <h3 style={{ ...ANTON, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 0.95, textTransform: "uppercase", margin: "12px 0 14px" }}>
              7 jours d&apos;essai<br />gratuits
            </h3>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(0,0,0,0.75)", marginBottom: 20 }}>
              Tous les matchs d&apos;EuroLeague et d&apos;EuroCup en live et en replay sur la plateforme officielle.
              Choisis ton abonnement sur EuroLeague TV et entre le code <strong>{ELTV_CODE}</strong> au moment du paiement.
            </p>
            <div style={{ marginBottom: 18 }}><CodeACopier code={ELTV_CODE} fond="rgba(255,255,255,0.35)" texte={BLACK} /></div>
            <div style={{ flex: 1 }} />
            <a href={ELTV_URL} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn-black" style={{ justifyContent: "center", padding: "16px 22px", fontSize: 15 }}>
              Essayer EuroLeague TV ↗
            </a>
          </div>

          {/* Fantasy */}
          <div style={{ background: "#fff", color: BLACK, borderRadius: 10, padding: "34px 32px 32px", display: "flex", flexDirection: "column", borderTop: `6px solid ${ORANGE}` }}>
            <span style={{ ...EYEBROW, color: "#C93E00" }}>· EuroLeague Fantasy</span>
            <h3 style={{ ...ANTON, fontSize: "clamp(32px, 3.6vw, 48px)", lineHeight: 0.95, textTransform: "uppercase", margin: "12px 0 14px" }}>
              La ligue<br />First Team
            </h3>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(0,0,0,0.7)", marginBottom: 18 }}>
              Monte ton équipe sur l&apos;EuroLeague Fantasy Challenge, rejoins notre ligue et viens nous défier. Des lots chaque mois et en fin de saison.
            </p>
            <div style={{ display: "grid", gap: 8, marginBottom: 18 }}>
              <div style={{ background: "#F4F1EC", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ ...EYEBROW, fontSize: 10, letterSpacing: 2, color: "#C93E00", marginBottom: 4 }}>Chaque mois</div>
                <div style={{ ...MANROPE(700), fontSize: 14 }}>2 places pour un match d&apos;EuroLeague au choix du gagnant</div>
              </div>
              <div style={{ background: "#F4F1EC", borderRadius: 8, padding: "12px 14px" }}>
                <div style={{ ...EYEBROW, fontSize: 10, letterSpacing: 2, color: "#C93E00", marginBottom: 6 }}>Classement final de la saison</div>
                {[
                  ["1er", "2 places pour le Final Four 2028"],
                  ["2e", "2 places pour un match d'EuroLeague au choix + 1 maillot officiel au choix"],
                  ["3e", "1 abonnement annuel EuroLeague TV pour la saison 2027-2028"],
                ].map(([r, t]) => (
                  <div key={r} style={{ display: "grid", gridTemplateColumns: "34px 1fr", gap: 6, alignItems: "baseline", marginTop: 4 }}>
                    <span style={{ ...ANTON, fontSize: 20, color: ORANGE }}>{r}</span>
                    <span style={{ ...MANROPE(700), fontSize: 14, lineHeight: 1.4 }}>{t}</span>
                  </div>
                ))}
              </div>
            </div>
            {FANTASY_CODE ? (
              <div style={{ marginBottom: 18 }}><CodeACopier code={FANTASY_CODE} fond="#fff" texte={BLACK} /></div>
            ) : (
              <p style={{ ...MANROPE(700), fontSize: 13, color: "rgba(0,0,0,0.5)", marginBottom: 18 }}>Code de la ligue bientôt disponible.</p>
            )}
            <div style={{ flex: 1 }} />
            <a href={FANTASY_URL} target="_blank" rel="noopener noreferrer" className="pill-btn" style={{ justifyContent: "center", padding: "16px 22px", fontSize: 15, background: ORANGE, color: "#fff" }}>
              Rejoindre la ligue ↗
            </a>
          </div>
        </div>
      </div>

      {modal && <VideoModal videoId={modal} onClose={() => setModal(null)} />}

      <style>{`
        .el-ep:hover { background: rgba(255,255,255,0.09) !important; }
        .el-ep-list { scrollbar-width: thin; scrollbar-color: #333 transparent; }
        @media (max-width: 900px) {
          .el-player-grid, .el-promos { grid-template-columns: 1fr !important; }
          .el-ep-list { max-height: none !important; flex-direction: row !important; overflow-x: auto; overflow-y: hidden !important; padding-bottom: 6px; }
          .el-ep { grid-template-columns: 1fr !important; flex: 0 0 210px; align-content: start; }
          .el-replays { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 768px) {
          .el-hero { padding: 56px 20px 48px !important; }
          .el-inner { padding: 44px 16px 72px !important; }
          .el-matchs { grid-template-columns: 1fr !important; }
          .el-match-row { flex-direction: column; align-items: flex-start !important; gap: 12px !important; }
        }
      `}</style>
    </section>
  );
}
