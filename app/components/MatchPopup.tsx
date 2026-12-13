"use client";
// Pop-up « prochains matchs EuroLeague / EuroCup » : s'affiche à l'arrivée sur le site,
// une seule fois par visite, et disparaît d'elle-même après le dernier match.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { MATCHS, MATCHS_FIN, YOUTUBE_URL, TWITCH_URL, LIVE } from "../lib/euroleague";
import { noelActif } from "../lib/noel";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });

const FIN = MATCHS_FIN; // après le dernier match, la pop-up ne s'affiche plus
const CLE = "ft-popup-matchs-dec26";
const CLE_LIVE = "ft-popup-live-2026-12-11"; // clé à part : ceux qui ont fermé l'annonce revoient la pop-up quand le live démarre

function enLive(t: number) {
  return t >= +LIVE.debut && t < +LIVE.fin;
}
const PAGES_SANS_POPUP = ["/quiz", "/tombola", "/compte", "/admin", "/big-ticket"];

export default function MatchPopup() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const maintenant = Date.now();
    if (PAGES_SANS_POPUP.some((p) => pathname?.startsWith(p))) return;
    if (enLive(maintenant)) {
      // Pendant le match : lecteur YouTube en lecture automatique, prioritaire sur tout le reste
      try { if (sessionStorage.getItem(CLE_LIVE)) return; } catch {}
      setLive(true);
      const t = setTimeout(() => setOuvert(true), 800);
      return () => clearTimeout(t);
    }
    if (maintenant >= +LIVE.debut) return; // le live est passé : plus d'annonce « prochains matchs »
    if (maintenant > +FIN) return;
    if (noelActif(maintenant)) return; // pendant l'offre de Noël, c'est la pop-up Noël qui s'affiche
    try { if (sessionStorage.getItem(CLE)) return; } catch {}
    const t = setTimeout(() => setOuvert(true), 1200);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!ouvert) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") fermer(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ouvert]);

  function fermer() {
    setOuvert(false);
    try { sessionStorage.setItem(live ? CLE_LIVE : CLE, "1"); } catch {}
  }

  if (!ouvert) return null;
  if (live) return (
    <div role="dialog" aria-modal="true" aria-labelledby="ft-popup-titre" onClick={fermer}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, animation: "ftPopFond .25s ease-out" }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", width: "100%", maxWidth: 860, maxHeight: "94vh", overflowY: "auto", background: "#0A0A0A", color: "#fff", borderRadius: 10, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", animation: "ftPopCarte .35s ease-out" }}>
        <div style={{ display: "flex", height: 5 }}>
          <div style={{ flex: 1, background: "#FE0000" }} /><div style={{ flex: 1, background: "#FED000" }} /><div style={{ flex: 1, background: "#002EFE" }} />
        </div>
        <button onClick={fermer} aria-label="Fermer"
          style={{ position: "absolute", top: 16, right: 14, width: 36, height: 36, borderRadius: 18, border: "none", background: "rgba(255,255,255,0.1)", color: "#fff", fontSize: 20, lineHeight: 1, cursor: "pointer" }}>
          ×
        </button>
        <div style={{ padding: "24px 24px 26px" }}>
          <span style={{ ...MANROPE(800), fontSize: 12, letterSpacing: 3, textTransform: "uppercase", color: "#FE0000", display: "inline-flex", alignItems: "center", gap: 8 }}>
            <span aria-hidden style={{ width: 10, height: 10, borderRadius: 5, background: "#FE0000", animation: "ftLive 1.2s ease-in-out infinite" }} />
            En live maintenant sur YouTube
          </span>
          <h2 id="ft-popup-titre" style={{ ...ANTON, fontSize: "clamp(28px, 6vw, 44px)", lineHeight: 0.95, textTransform: "uppercase", margin: "10px 44px 18px 0" }}>
            {LIVE.affiche}
          </h2>
          <div style={{ position: "relative", width: "100%", aspectRatio: "16 / 9", background: "#000", borderRadius: 6, overflow: "hidden" }}>
            <iframe
              src={`https://www.youtube.com/embed/${LIVE.videoId}?autoplay=1&mute=1&playsinline=1&rel=0`}
              title={`${LIVE.affiche}, en live sur First Team`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
            />
          </div>
          <div style={{ marginTop: 20 }}>
            <a href={LIVE.url} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn-red" onClick={fermer}>Regarder sur YouTube ↗</a>
          </div>
        </div>
      </div>
      <style>{`@keyframes ftPopFond{from{opacity:0}to{opacity:1}}@keyframes ftPopCarte{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}@keyframes ftLive{0%,100%{opacity:1}50%{opacity:.25}}`}</style>
    </div>
  );
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ft-popup-titre" onClick={fermer}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, animation: "ftPopFond .25s ease-out" }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", width: "100%", maxWidth: MATCHS.length > 1 ? 720 : 520, maxHeight: "92vh", overflowY: "auto", background: "#0A0A0A", color: "#fff", borderRadius: 10, overflow: "hidden", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", animation: "ftPopCarte .35s ease-out" }}>
        <div style={{ display: "flex", height: 5 }}>
          <div style={{ flex: 1, background: "#FE0000" }} /><div style={{ flex: 1, background: "#FED000" }} /><div style={{ flex: 1, background: "#002EFE" }} />
        </div>
        <button onClick={fermer} aria-label="Fermer"
          style={{ position: "absolute", top: 16, right: 14, width: 36, height: 36, borderRadius: 18, border: "none", background: "rgba(255,255,255,0.1)", color: "#fff", fontSize: 20, lineHeight: 1, cursor: "pointer" }}>
          ×
        </button>
        <div style={{ padding: "30px 30px 28px" }}>
          <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#FE0000" }}>· En live sur First Team</span>
          <h2 id="ft-popup-titre" style={{ ...ANTON, fontSize: "clamp(30px, 7vw, 40px)", lineHeight: 0.95, textTransform: "uppercase", margin: "10px 40px 22px 0" }}>
            Les prochains matchs <span style={{ color: "#FED000" }}>EuroLeague / EuroCup</span>
          </h2>
          <div className="ft-popup-matchs" style={{ display: "grid", gridTemplateColumns: `repeat(${MATCHS.length}, 1fr)`, gap: 12, marginBottom: 22 }}>
            {MATCHS.map((m) => (
              <div key={m.affiche}>
                {m.visuel ? (
                  <img src={m.visuel} alt={`${m.affiche}, ${m.comp}, ${m.jour} ${m.date} à ${m.heure}, en live sur First Team`}
                    style={{ width: "100%", aspectRatio: "16 / 9", objectFit: "cover", display: "block", borderRadius: 6 }} />
                ) : null}
                <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
                  <span style={{ ...ANTON, fontSize: 18, lineHeight: 1, color: "#FED000", whiteSpace: "nowrap" }}>{m.date}</span>
                  <span style={{ ...ANTON, fontSize: 16, lineHeight: 1.1, textTransform: "uppercase" }}>{m.affiche}</span>
                </div>
                <div style={{ ...MANROPE(600), fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 3 }}>{m.comp} · {m.jour} {m.heure}</div>
              </div>
            ))}
          </div>
          <p style={{ ...MANROPE(700), fontSize: 15, marginBottom: 16 }}>Gratuit et en live sur YouTube et Twitch.</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer" className="pill-btn pill-btn-red" onClick={fermer}>Notre chaîne YouTube ↗</a>
            <a href={TWITCH_URL} target="_blank" rel="noopener noreferrer" className="pill-btn" onClick={fermer} style={{ background: "#9146FF", color: "#fff" }}>Twitch ↗</a>
          </div>
          <Link href="/#euroleague" onClick={fermer} style={{ ...MANROPE(800), fontSize: 14, color: "#FED000", display: "inline-block", marginTop: 18, textDecoration: "underline", textUnderlineOffset: 4 }}>
            Tout l&apos;EuroLeague sur First Team →
          </Link>
        </div>
      </div>
      <style>{`@media (max-width: 600px){.ft-popup-matchs{grid-template-columns:1fr !important}}@keyframes ftPopFond{from{opacity:0}to{opacity:1}}@keyframes ftPopCarte{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
