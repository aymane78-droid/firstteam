"use client";

import { useEffect, useRef, useState } from "react";
import type { Finaliste, Phase } from "./finalistes";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const PINK = "#D6338A";
const PINK_DARK = "#A8236A";
const BLACK = "#0A0A0A";

/* ---------- Carrousel de photos (glisser au doigt, flèches, points) ---------- */
function Carrousel({ f, gagnant }: { f: Finaliste; gagnant: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const slides = f.photos.length ? f.photos : [null, null, null];
  const n = slides.length;

  const aller = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const j = (k + n) % n;
    el.scrollTo({ left: j * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div style={{ position: "relative", aspectRatio: "1 / 1", background: BLACK }}>
      <div
        ref={ref}
        className="t5v-track"
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}
        style={{ display: "flex", overflowX: "auto", scrollSnapType: "x mandatory", height: "100%" }}
      >
        {slides.map((p, k) => (
          <div key={k} style={{ flex: "0 0 100%", height: "100%", scrollSnapAlign: "start", position: "relative" }}>
            {p ? (
              <img src={p.src} alt={p.alt} loading="lazy" draggable={false} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            ) : (
              <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <span style={{ ...ANTON, fontSize: 96, lineHeight: 1, color: "rgba(214,51,138,0.22)" }}>N°{f.id}</span>
                <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "rgba(255,255,255,0.55)" }}>Photo {k + 1} à venir</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Numéro de la paire */}
      <span style={{ position: "absolute", top: 14, left: 14, ...ANTON, fontSize: 22, lineHeight: 1, background: PINK, color: "#fff", padding: "7px 10px 6px", borderRadius: 4 }}>N°{f.id}</span>
      {gagnant && (
        <span style={{ position: "absolute", top: 14, right: 14, ...MANROPE(800), fontSize: 11, letterSpacing: 2, textTransform: "uppercase", background: "#FED000", color: BLACK, padding: "8px 10px", borderRadius: 4 }}>★ Grand vainqueur</span>
      )}

      {n > 1 && (
        <>
          <button type="button" aria-label="Photo précédente" onClick={() => aller(i - 1)} className="t5v-arrow" style={{ left: 12 }}>‹</button>
          <button type="button" aria-label="Photo suivante" onClick={() => aller(i + 1)} className="t5v-arrow" style={{ right: 12 }}>›</button>
          <div style={{ position: "absolute", bottom: 14, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 6 }}>
            {slides.map((_, k) => (
              <button key={k} type="button" aria-label={`Photo ${k + 1}`} onClick={() => aller(k)}
                style={{ width: k === i ? 22 : 8, height: 8, borderRadius: 4, border: "none", padding: 0, cursor: "pointer", background: k === i ? "#fff" : "rgba(255,255,255,0.45)", transition: "width .2s" }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Carte d'une paire ---------- */
function CartePaire({ f, phase, monVote, gagnant, onVoter }: { f: Finaliste; phase: Phase; monVote: string | null; gagnant: boolean; onVoter: () => void }) {
  const [ouvert, setOuvert] = useState(false);
  const long = f.histoire.length > 200;
  const estMonVote = monVote === f.id;

  let bouton: React.ReactNode;
  if (phase === "vote" && !monVote) {
    bouton = <button type="button" onClick={onVoter} className="pill-btn t5v-btn" style={{ background: PINK, color: "#fff" }}>Voter pour la N°{f.id}</button>;
  } else if (estMonVote) {
    bouton = <div className="pill-btn t5v-btn" style={{ background: BLACK, color: "#fff", cursor: "default" }}>✓ Ton vote</div>;
  } else if (phase === "attente") {
    bouton = <div className="pill-btn t5v-btn" style={{ background: "rgba(0,0,0,0.08)", color: "rgba(0,0,0,0.45)", cursor: "default" }}>Vote dès le 6 janvier</div>;
  } else {
    bouton = null;
  }

  return (
    <article style={{ background: "#fff", borderRadius: 10, overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 10px 30px rgba(0,0,0,0.06)", outline: gagnant ? "4px solid #FED000" : estMonVote ? `3px solid ${PINK}` : "none" }}>
      <Carrousel f={f} gagnant={gagnant} />
      <div className="t5v-body" style={{ padding: "24px 26px 26px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3 style={{ ...ANTON, fontSize: "clamp(26px, 2.6vw, 34px)", lineHeight: 0.98, textTransform: "uppercase", color: BLACK }}>{f.nom}</h3>
        <p style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: PINK_DARK, margin: "10px 0 14px" }}>
          par {f.createur}{f.ville ? ` · ${f.ville}` : ""}{f.insta ? ` · @${f.insta}` : ""}
        </p>
        <p className={ouvert ? "" : "t5v-clamp"} style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.65, color: "rgba(0,0,0,0.7)" }}>
          {f.histoire}
        </p>
        {long && (
          <button type="button" onClick={() => setOuvert(!ouvert)} style={{ ...MANROPE(800), fontSize: 13, color: BLACK, background: "none", border: "none", padding: 0, marginTop: 8, cursor: "pointer", alignSelf: "flex-start", textDecoration: "underline", textUnderlineOffset: 3 }}>
            {ouvert ? "Réduire" : "Lire toute l'histoire"}
          </button>
        )}
        <div style={{ flex: 1, minHeight: 20 }} />
        {bouton}
      </div>
    </article>
  );
}

/* ---------- Fenêtre de vote ---------- */
function FenetreVote({ f, apercu, onFermer, onVote }: { f: Finaliste; apercu?: string; onFermer: () => void; onVote: (id: string) => void }) {
  const [prenom, setPrenom] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [etat, setEtat] = useState<"form" | "envoi" | "merci">("form");
  const [erreur, setErreur] = useState("");
  const [copie, setCopie] = useState(false);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onFermer();
    window.addEventListener("keydown", esc);
    const o = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = o; };
  }, [onFermer]);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur("");
    setEtat("envoi");
    try {
      const r = await fetch("/api/tatum5/vote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: f.id, prenom, email, consent, apercu }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) { setEtat("merci"); onVote(f.id); return; }
      setErreur(d.message || "Petit souci, réessaie.");
      if (r.status === 409) onVote("?");
    } catch {
      setErreur("Connexion impossible, réessaie.");
    }
    setEtat("form");
  }

  async function partager() {
    const url = `${window.location.origin}/tatum5`;
    const texte = `J'ai voté pour la paire N°${f.id} « ${f.nom} » au Tatum 5 Custom Challenge de First Team. À toi de voter !`;
    try {
      if (navigator.share) { await navigator.share({ title: "Tatum 5 · Custom Challenge", text: texte, url }); return; }
      await navigator.clipboard.writeText(`${texte} ${url}`);
      setCopie(true);
    } catch { /* partage annulé */ }
  }

  const champ: React.CSSProperties = { ...MANROPE(600), fontSize: 16, width: "100%", padding: "14px 16px", borderRadius: 8, border: "1.5px solid rgba(0,0,0,0.15)", background: "#fff", color: BLACK, outline: "none" };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="t5v-titre" onClick={onFermer}
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(10,10,10,0.72)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: 460, maxHeight: "92vh", overflowY: "auto", position: "relative", borderTop: `6px solid ${PINK}` }}>
        <button type="button" onClick={onFermer} aria-label="Fermer" style={{ position: "absolute", top: 12, right: 14, background: "none", border: "none", fontSize: 26, lineHeight: 1, cursor: "pointer", color: BLACK }}>×</button>
        <div style={{ padding: "28px 28px 30px" }}>
          {etat === "merci" ? (
            <>
              <span style={{ ...ANTON, fontSize: 64, lineHeight: 1, color: PINK }}>✓</span>
              <h2 id="t5v-titre" style={{ ...ANTON, fontSize: 40, lineHeight: 0.95, textTransform: "uppercase", margin: "10px 0 12px" }}>Vote enregistré !</h2>
              <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(0,0,0,0.7)", marginBottom: 22 }}>
                Merci {prenom}, ton vote pour la paire N°{f.id} « {f.nom} » est bien pris en compte.
                {apercu ? " (Aperçu : rien n'a été enregistré.)" : ""} Le grand vainqueur sera annoncé le 15 janvier.
              </p>
              <button type="button" onClick={partager} className="pill-btn t5v-btn" style={{ background: BLACK, color: "#fff" }}>
                {copie ? "Lien copié ✓" : "Faire voter mes potes ↗"}
              </button>
            </>
          ) : (
            <form onSubmit={envoyer}>
              <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: PINK_DARK }}>· Ton vote</span>
              <h2 id="t5v-titre" style={{ ...ANTON, fontSize: 36, lineHeight: 0.95, textTransform: "uppercase", margin: "8px 0 6px" }}>N°{f.id} · {f.nom}</h2>
              <p style={{ ...MANROPE(600), fontSize: 14, color: "rgba(0,0,0,0.55)", marginBottom: 22 }}>par {f.createur} · un seul vote par personne, pas de retour en arrière.</p>
              <label style={{ display: "block", marginBottom: 12 }}>
                <span style={{ ...MANROPE(800), fontSize: 12, display: "block", marginBottom: 6 }}>Prénom</span>
                <input required value={prenom} onChange={(e) => setPrenom(e.target.value)} autoComplete="given-name" maxLength={40} style={champ} />
              </label>
              <label style={{ display: "block", marginBottom: 16 }}>
                <span style={{ ...MANROPE(800), fontSize: 12, display: "block", marginBottom: 6 }}>Email</span>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" maxLength={120} style={champ} />
              </label>
              <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 20, cursor: "pointer" }}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 3, width: 18, height: 18, accentColor: PINK, flexShrink: 0 }} />
                <span style={{ ...MANROPE(500), fontSize: 13, lineHeight: 1.5, color: "rgba(0,0,0,0.7)" }}>
                  J&apos;accepte que First Team utilise mon email uniquement pour vérifier qu&apos;il y a un vote par personne. Il est supprimé au plus tard le 31 mars 2027.
                </span>
              </label>
              {erreur && <p role="alert" style={{ ...MANROPE(700), fontSize: 14, color: "#D00000", marginBottom: 14 }}>{erreur}</p>}
              <button type="submit" disabled={etat === "envoi" || !consent} className="pill-btn t5v-btn"
                style={{ background: PINK, color: "#fff", opacity: etat === "envoi" || !consent ? 0.5 : 1, cursor: etat === "envoi" || !consent ? "not-allowed" : "pointer" }}>
                {etat === "envoi" ? "Envoi…" : "Valider mon vote"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Section complète ---------- */
export default function VoteSection({ finalistes, phase, apercu, gagnantId }: { finalistes: Finaliste[]; phase: Phase; apercu?: string; gagnantId: string | null }) {
  const cle = apercu ? "ft-t5-vote-apercu" : "ft-t5-vote";
  const [monVote, setMonVote] = useState<string | null>(null);
  const [choix, setChoix] = useState<Finaliste | null>(null);

  useEffect(() => {
    try { setMonVote(localStorage.getItem(cle)); } catch { /* navigation privée */ }
  }, [cle]);

  const voter = (id: string) => {
    setMonVote(id === "?" ? null : id);
    try { if (id !== "?") localStorage.setItem(cle, id); } catch { /* rien */ }
  };

  return (
    <section id="vote" style={{ scrollMarginTop: 90, maxWidth: 1100, margin: "0 auto", padding: "36px 24px 0" }}>
      {monVote && phase === "vote" && (
        <p style={{ ...MANROPE(700), fontSize: 15, background: BLACK, color: "#fff", borderRadius: 8, padding: "14px 18px", marginBottom: 20 }}>
          ✓ Tu as voté pour la paire N°{monVote}. Merci ! Résultat le 15 janvier.
        </p>
      )}
      <div className="t5v-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {finalistes.map((f) => (
          <CartePaire key={f.id} f={f} phase={phase} monVote={monVote} gagnant={gagnantId === f.id} onVoter={() => setChoix(f)} />
        ))}
      </div>
      {choix && <FenetreVote f={choix} apercu={apercu} onFermer={() => setChoix(null)} onVote={voter} />}

      <style>{`
        .t5v-track { scrollbar-width: none; -webkit-overflow-scrolling: touch; }
        .t5v-track::-webkit-scrollbar { display: none; }
        .t5v-arrow { position: absolute; top: 50%; transform: translateY(-50%); width: 42px; height: 42px; border-radius: 50%; border: none; background: rgba(255,255,255,0.92); color: ${BLACK}; font-size: 26px; line-height: 1; cursor: pointer; display: flex; align-items: center; justify-content: center; padding-bottom: 3px; box-shadow: 0 4px 14px rgba(0,0,0,0.18); }
        .t5v-btn { justify-content: center; padding: 17px 24px; font-size: 15px; text-align: center; width: 100%; border: none; }
        .t5v-clamp { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
        @media (max-width: 768px) {
          .t5v-grid { grid-template-columns: 1fr !important; }
          .t5v-body { padding: 22px 20px 22px !important; }
          .t5v-arrow { width: 36px; height: 36px; font-size: 22px; }
        }
      `}</style>
    </section>
  );
}
