"use client";
// Pop-ups d'arrivée en rotation : une seule par visite, la suivante (dans l'ordre de POPUPS) à la visite d'après.
// Les pop-ups hors période sortent toutes seules de la rotation (app/lib/popups.ts).
// Aperçu d'une pop-up précise : ajouter ?popup=noel | big-ticket | tatum5 | episode2 | euroleague à n'importe quelle page.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { POPUPS, PAGES_SANS_POPUP, EPISODE2, type PopupId } from "../lib/popups";
import { LIVE } from "../lib/euroleague";
import { NOEL_PHOTO, NOEL_TICKET } from "../lib/noel";
import NoelContenu from "./NoelPopup";
import { EuroLeagueContenu } from "./MatchPopup";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif", fontWeight: 400 };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const YELLOW = "#FED000";
const BLACK = "#0A0A0A";
const PINK = "#D6338A";

const CLE_DERNIERE = "ft-popup-derniere"; // localStorage : dernière pop-up montrée (pour passer à la suivante)
const CLE_VISITE = "ft-popup-visite"; // sessionStorage : une seule pop-up par visite

const EYEBROW = (couleur: string): React.CSSProperties => ({ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: couleur });
const TITRE: React.CSSProperties = { ...ANTON, fontSize: "clamp(30px, 7vw, 42px)", lineHeight: 0.95, textTransform: "uppercase", margin: "10px 40px 14px 0" };
const TEXTE: React.CSSProperties = { ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,0.75)", marginBottom: 20 };
const NOTE: React.CSSProperties = { ...MANROPE(600), fontSize: 12, color: "rgba(255,255,255,0.5)", textAlign: "center", marginTop: 12 };
const BOUTON: React.CSSProperties = { justifyContent: "center", width: "100%", padding: "15px 20px", fontSize: 15 };

/* ---------- Big Ticket ---------- */
function BigTicketContenu({ fermer }: { fermer: () => void }) {
  return (
    <div style={{ padding: "28px 30px 26px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", background: YELLOW, color: BLACK, borderRadius: 7, padding: "5px 12px 5px 16px" }}>
          <span style={{ position: "absolute", left: -7, top: "50%", width: 14, height: 14, marginTop: -7, borderRadius: 7, background: BLACK }} />
          <span style={{ position: "absolute", right: -7, top: "50%", width: 14, height: 14, marginTop: -7, borderRadius: 7, background: BLACK }} />
          <span style={{ ...ANTON, fontSize: 28, lineHeight: 1, textTransform: "uppercase" }}>Big Ticket</span>
          <span style={{ borderLeft: `2px dashed ${BLACK}`, height: 30, margin: "0 10px 0 12px" }} />
          <span style={{ ...MANROPE(800), fontSize: 9, lineHeight: 1.3, letterSpacing: 1 }}>N°01<br />25.12</span>
        </div>
        <span style={EYEBROW(RED)}>Christmas Edition</span>
      </div>
      <h2 id="ft-popup-titre" style={{ ...TITRE, marginTop: 18 }}>
        Tes pronos pour les <span style={{ color: YELLOW }}>5 matchs</span> de <span style={{ color: RED }}>Noël</span>
      </h2>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 150px", gap: 16, alignItems: "center", marginBottom: 20 }} className="ftp-bt">
        <p style={{ ...TEXTE, marginBottom: 0 }}>
          Pour chaque match du 25 décembre, choisis le vainqueur et le meilleur marqueur. C&apos;est gratuit, et le meilleur score repart avec le sweat First Team.
        </p>
        <div style={{ background: "#fff", borderRadius: 10, overflow: "hidden" }}>
          <div style={{ ...MANROPE(800), background: RED, color: "#fff", fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase", padding: "6px 10px" }}>À gagner</div>
          <img src="/media/big-ticket/sweat-dos.jpg" alt="Le sweat First Team de la capsule 10 ans, vu de dos" style={{ display: "block", width: "100%", aspectRatio: "1 / 1", objectFit: "contain", padding: 6 }} />
        </div>
      </div>
      <Link href="/big-ticket" onClick={fermer} className="pill-btn pill-btn-red" style={BOUTON}>Je fais mes pronos →</Link>
      <p style={NOTE}>Gratuit · pronos ouverts jusqu&apos;au 25 décembre à 18h</p>
      <style>{`@media (max-width: 480px){.ftp-bt{grid-template-columns:1fr 110px !important}}`}</style>
    </div>
  );
}

/* ---------- Concours Tatum 5 ---------- */
function Tatum5Contenu({ fermer }: { fermer: () => void }) {
  return (
    <>
      <img src="/media/tatum5/san-antonio.jpg" alt="Le River Walk de San Antonio au coucher du soleil"
        style={{ display: "block", width: "100%", height: "clamp(130px, 24vh, 210px)", objectFit: "cover" }} />
      <div style={{ padding: "26px 30px 26px" }}>
        <span style={EYEBROW(PINK)}>· Concours Tatum 5</span>
        <h2 id="ft-popup-titre" style={TITRE}>
          Gagne un voyage à <span style={{ color: YELLOW }}>San Antonio</span>
        </h2>
        <p style={TEXTE}>
          Personnalise ta paire de Jordan Tatum 5 sur Nike By You et envoie-nous ta création. À la clé : un voyage pour 2 du 5 au 13 mars 2027, avec les vols, l&apos;hôtel et trois matchs des Spurs.
        </p>
        <Link href="/tatum5" onClick={fermer} className="pill-btn" style={{ ...BOUTON, background: PINK, color: "#fff" }}>Je participe →</Link>
        <p style={NOTE}>Candidatures jusqu&apos;au 3 janvier inclus</p>
      </div>
    </>
  );
}

/* ---------- Épisode 2 des 10 ans ---------- */
function Episode2Contenu({ fermer }: { fermer: () => void }) {
  return (
    <>
      <img src={NOEL_PHOTO} alt="L'équipe First Team sur scène lors de la première soirée des 10 ans"
        style={{ display: "block", width: "100%", height: "clamp(130px, 22vh, 190px)", objectFit: "cover", objectPosition: "50% 25%" }} />
      <div style={{ padding: "26px 30px 26px" }}>
        <span style={EYEBROW(RED)}>· Les 10 ans de First Team</span>
        <h2 id="ft-popup-titre" style={TITRE}>
          Réserve ta place pour <span style={{ color: YELLOW }}>l&apos;épisode 2</span>
        </h2>
        <img src={NOEL_TICKET} alt="Ticket de la soirée des 10 ans de First Team, le 26 mars à 21h au République"
          style={{ display: "block", width: "84%", height: "auto", margin: "2px auto 14px", transform: "rotate(-2deg)", filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.6))" }} />
        <p style={TEXTE}>Viens défier First Team en live au théâtre, avec toute la communauté.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
          {[EPISODE2.date, EPISODE2.lieu].map((t) => (
            <span key={t} style={{ ...MANROPE(800), fontSize: 13, background: "rgba(255,255,255,0.08)", borderRadius: 999, padding: "8px 14px" }}>{t}</span>
          ))}
        </div>
        <a href={EPISODE2.url} target="_blank" rel="noopener noreferrer" onClick={fermer} className="pill-btn pill-btn-red" style={BOUTON}>Réserver ma place ↗</a>
        <p style={NOTE}>Réservation sur BilletReduc</p>
      </div>
    </>
  );
}

const CONTENUS: Record<PopupId, (p: { fermer: () => void }) => React.ReactNode> = {
  noel: NoelContenu,
  "big-ticket": BigTicketContenu,
  tatum5: Tatum5Contenu,
  episode2: Episode2Contenu,
  euroleague: EuroLeagueContenu,
};

/** Choisit la pop-up de cette visite : la première active après la dernière montrée (dans l'ordre de POPUPS). */
function choisir(now: number, pathname: string): PopupId | null {
  const dispo = POPUPS.filter((p) => p.actif(now) && !p.pagesSans?.some((x) => pathname.startsWith(x)));
  if (!dispo.length) return null;
  let derniere: string | null = null;
  try { derniere = localStorage.getItem(CLE_DERNIERE); } catch {}
  const iDerniere = POPUPS.findIndex((p) => p.id === derniere);
  if (iDerniere < 0) return dispo[0].id;
  for (let k = 1; k <= POPUPS.length; k++) {
    const p = POPUPS[(iDerniere + k) % POPUPS.length];
    if (dispo.includes(p)) return p.id;
  }
  return dispo[0].id;
}

export default function PopupTournante() {
  const pathname = usePathname() ?? "/";
  const [id, setId] = useState<PopupId | null>(null);

  useEffect(() => {
    const now = Date.now();
    if (now >= +LIVE.debut && now < +LIVE.fin) return; // pendant un live, c'est le lecteur YouTube qui s'affiche
    if (PAGES_SANS_POPUP.some((p) => pathname.startsWith(p))) return;
    let choix: PopupId | null = null;
    const force = new URLSearchParams(window.location.search).get("popup");
    if (force && POPUPS.some((p) => p.id === force)) choix = force as PopupId;
    else {
      try { if (sessionStorage.getItem(CLE_VISITE)) return; } catch {}
      choix = choisir(now, pathname);
      if (!choix) return;
      try { localStorage.setItem(CLE_DERNIERE, choix); sessionStorage.setItem(CLE_VISITE, choix); } catch {}
    }
    const c = choix;
    const t = setTimeout(() => setId(c), 1200);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(() => {
    if (!id) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setId(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [id]);

  if (!id) return null;
  const fermer = () => setId(null);
  const Contenu = CONTENUS[id];
  const large = id === "euroleague";
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="ft-popup-titre" onClick={fermer} data-popup={id}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, animation: "ftPopFond .25s ease-out" }}>
      <div onClick={(e) => e.stopPropagation()}
        style={{ position: "relative", width: "100%", maxWidth: large ? 720 : 540, maxHeight: "92vh", overflowY: "auto", background: BLACK, color: "#fff", borderRadius: 10, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", animation: "ftPopCarte .35s ease-out" }}>
        <div style={{ display: "flex", height: 5 }}>
          <div style={{ flex: 1, background: RED }} /><div style={{ flex: 1, background: YELLOW }} /><div style={{ flex: 1, background: "#002EFE" }} />
        </div>
        <button onClick={fermer} aria-label="Fermer"
          style={{ position: "absolute", top: 16, right: 14, zIndex: 2, width: 36, height: 36, borderRadius: 18, border: "none", background: "rgba(0,0,0,0.55)", color: "#fff", fontSize: 20, lineHeight: 1, cursor: "pointer" }}>
          ×
        </button>
        <Contenu fermer={fermer} />
      </div>
      <style>{`@keyframes ftPopFond{from{opacity:0}to{opacity:1}}@keyframes ftPopCarte{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:none}}`}</style>
    </div>
  );
}
