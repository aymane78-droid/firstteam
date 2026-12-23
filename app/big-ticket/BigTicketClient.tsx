"use client";
// Big Ticket · Christmas Edition — jeu de pronos sur les 5 matchs de Noël.
// En invité, les pronos restent dans le navigateur ; connecté, ils sont enregistrés sur le compte.
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BT_REGLEMENT } from "@/app/lib/big-ticket-reglement";
import { Attente, Fin, type VueResultats } from "./Apres";
import { AUTRE, BAREME, BT_FERMETURE, MATCHS, complet, pointsPossibles, type Prono, type Pronos } from "@/app/lib/big-ticket";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif", fontWeight: 400 };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const YELLOW = "#FED000";
const BLUE = "#002EFE";
const BLACK = "#0A0A0A";
const LOCAL = "ft-big-ticket-noel-2026";

type Compte = { prenom: string; pseudo: string; complet: boolean } | null;
export type Phase = "jeu" | "attente" | "resultats";
export type { VueResultats };
type Stats = Record<string, { ext: number; dom: number }>;

/* ---------- Compte à rebours ---------- */
function useRebours() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const reste = Math.max(0, +BT_FERMETURE - (now ?? 0));
  return { pret: now !== null, ferme: now !== null && reste <= 0, j: Math.floor(reste / 86_400_000), h: Math.floor(reste / 3_600_000) % 24, m: Math.floor(reste / 60_000) % 60, s: Math.floor(reste / 1000) % 60 };
}

function Case({ n, label, rouge, jaune }: { n: number; label: string; rouge?: boolean; jaune?: boolean }) {
  return (
    <div className="bt-case" style={{ width: 82, height: 72, borderRadius: 8, background: rouge ? RED : "#141414", border: rouge ? "none" : "1px solid #262626", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <span className="bt-case-n" style={{ ...ANTON, fontSize: 34, lineHeight: 1, color: jaune ? YELLOW : "#fff" }}>{String(n).padStart(2, "0")}</span>
      <span style={{ ...MANROPE(700), fontSize: 10, textTransform: "uppercase", color: rouge ? "#fff" : "rgba(255,255,255,0.6)", marginTop: 5 }}>{label}</span>
    </div>
  );
}

/* ---------- Une affiche ---------- */
function Affiche({ i, m, p, stats, verrou, flash, onChange }: { i: number; m: (typeof MATCHS)[number]; p: Prono; stats?: { ext: number; dom: number }; verrou: boolean; flash?: boolean; onChange: (p: Prono) => void }) {
  const total = (stats?.ext ?? 0) + (stats?.dom ?? 0);
  const pct = (n: number) => (total >= 10 ? ` · ${Math.round((n / total) * 100)}%` : "");
  const statut = complet(p) ? "ok" : p.v !== undefined || p.m !== undefined ? "moitie" : "afaire";

  const equipe = (cote: 0 | 1) => {
    const sel = p.v === cote;
    return (
      <button type="button" disabled={verrou} onClick={() => onChange({ ...p, v: cote })} className="bt-team" aria-pressed={sel}
        style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4, textAlign: "left", padding: "10px 12px", borderRadius: 8, cursor: verrou ? "default" : "pointer",
          background: sel ? YELLOW : "#fff", border: `2px solid ${sel ? YELLOW : "#fff"}`, color: BLACK, boxShadow: sel ? "0 0 0 3px rgba(254,208,0,.25)" : "none" }}>
        <span style={{ ...MANROPE(800), fontSize: 9.5, letterSpacing: 1, textTransform: "uppercase", color: sel ? "rgba(10,10,10,.65)" : "#8a8a8a" }}>
          {cote === 0 ? "Ext." : "Dom."}{pct(cote === 0 ? stats?.ext ?? 0 : stats?.dom ?? 0)}<span className="bt-cm">{total >= 10 ? " de la commu" : ""}</span>
        </span>
        <span className="bt-tn" style={{ ...ANTON, fontSize: 20, lineHeight: 1, textTransform: "uppercase", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{cote === 0 ? m.ext : m.dom}</span>
      </button>
    );
  };

  const chip = (k: number, label: string, title?: string) => {
    const sel = p.m === k;
    const autre = k === AUTRE;
    return (
      <button key={k} type="button" title={title} disabled={verrou} aria-pressed={sel} onClick={() => onChange({ ...p, m: k, a: autre ? p.a ?? "" : undefined })}
        style={{ ...MANROPE(700), fontSize: 12.5, padding: "6px 11px", borderRadius: 999, cursor: verrou ? "default" : "pointer",
          background: sel ? "#fff" : autre ? "transparent" : "#1d1d1d", color: sel ? BLACK : autre ? "#9a9a9a" : "#ddd",
          border: `1.5px ${autre && !sel ? "dashed" : "solid"} ${sel ? "#fff" : autre ? "#3a3a3a" : "#2c2c2c"}` }}>
        {label}
      </button>
    );
  };

  return (
    <article className={flash ? "bt-flash" : undefined} style={{ background: "#141414", border: "1px solid #242424", borderLeft: `5px solid ${m.couleur}`, borderRadius: 10, padding: "12px 16px 14px" }}>
      <header className="bt-head" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
        <span style={{ ...ANTON, fontSize: 18, color: m.couleur }}>#{i}</span>
        <h3 style={{ ...ANTON, fontSize: 18, textTransform: "uppercase", flex: 1, margin: 0, letterSpacing: 0.2 }}>{m.titre}</h3>
        <span className="bt-meta" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ ...MANROPE(700), fontSize: 12, color: "#aaa" }}>{m.date}</span>
          <span style={{ ...MANROPE(800), fontSize: 10, letterSpacing: 1, textTransform: "uppercase", padding: "4px 8px", borderRadius: 999,
            background: statut === "ok" ? "rgba(61,220,132,.16)" : statut === "moitie" ? "rgba(254,208,0,.15)" : "#262626",
            color: statut === "ok" ? "#3DDC84" : statut === "moitie" ? YELLOW : "#bbb" }}>
            {statut === "ok" ? "✓ Fait" : statut === "moitie" ? "1/2" : "À faire"}
          </span>
        </span>
      </header>
      <div className="bt-row" style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 16, alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          {equipe(0)}<span style={{ ...ANTON, color: "#555", fontSize: 16 }}>@</span>{equipe(1)}
        </div>
        <div>
          <div style={{ ...MANROPE(800), fontSize: 9.5, letterSpacing: 1.5, textTransform: "uppercase", color: "#777", marginBottom: 6 }}>Meilleur marqueur</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {m.joueurs.map((jr, k) => chip(k, jr.court, jr.nom))}
            {chip(AUTRE, `Autre · +${BAREME.autre}`)}
          </div>
          {p.m === AUTRE && (
            <input value={p.a ?? ""} disabled={verrou} maxLength={40} placeholder="Nom du joueur" onChange={(e) => onChange({ ...p, a: e.target.value })}
              style={{ ...MANROPE(600), fontSize: 13, marginTop: 8, width: "100%", padding: "8px 12px", borderRadius: 8, border: "1.5px solid #333", background: "#1b1b1b", color: "#fff", outline: "none" }} />
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------- Page ---------- */
export default function BigTicketClient(props: { cle: string | null; phase: Phase; compte: Compte; initial: Pronos | null; stats: Stats; joueurs: number; vue: VueResultats | null }) {
  const { cle, phase, compte, vue } = props;
  const urlConnexion = `/compte?retour=${encodeURIComponent(`/big-ticket${cle ? `?k=${cle}` : ""}`)}`;
  if (phase === "resultats" && vue) return <Fin vue={vue} compte={compte} urlConnexion={urlConnexion} />;
  return <Jeu {...props} />;
}

function Jeu({ cle, phase, compte, initial, stats: stats0, joueurs }: { cle: string | null; phase: Phase; compte: Compte; initial: Pronos | null; stats: Stats; joueurs: number }) {
  const [pronos, setPronos] = useState<Pronos>(initial ?? {});
  const [enregistre, setEnregistre] = useState<string>(JSON.stringify(initial ?? {}));
  const [stats, setStats] = useState(stats0);
  const [etat, setEtat] = useState<"" | "envoi" | "ok">("");
  const [erreur, setErreur] = useState("");
  const [reglement, setReglement] = useState(false);
  const [flash, setFlash] = useState<string[]>([]);
  const [toast, setToast] = useState("");
  const [express_, setExpress_] = useState(false);
  const r = useRebours();
  const verrou = r.ferme || phase !== "jeu";
  const attente = phase === "attente" || r.ferme; // après le premier coup d'envoi : fenêtre « en attente des résultats » par-dessus la page

  // Invité (ou rien d'enregistré) : on reprend les pronos gardés dans le navigateur.
  useEffect(() => {
    if (initial) return;
    try { const v = localStorage.getItem(LOCAL); if (v) setPronos(JSON.parse(v)); } catch {}
  }, [initial]);
  useEffect(() => { try { localStorage.setItem(LOCAL, JSON.stringify(pronos)); } catch {} }, [pronos]);

  const faits = MATCHS.filter((m) => complet(pronos[m.id])).length;
  const pts = pointsPossibles(pronos);
  const modifie = JSON.stringify(pronos) !== enregistre;
  const retour = `/big-ticket${cle ? `?k=${cle}` : ""}`;
  const urlConnexion = `/compte?retour=${encodeURIComponent(retour)}`;

  const maj = (id: string, p: Prono) => { setPronos((x) => ({ ...x, [id]: p })); setEtat(""); setErreur(""); };

  // Prono express : remplit les matchs incomplets un par un, avec un flash sur chaque affiche et un message.
  function express() {
    if (express_) return;
    const aRemplir = MATCHS.filter((m) => !complet(pronos[m.id]));
    if (!aRemplir.length) { montrerToast("Tes 5 matchs sont déjà remplis"); return; }
    setExpress_(true); setEtat("");
    document.getElementById("affiches")?.scrollIntoView({ behavior: "smooth", block: "start" });
    aRemplir.forEach((m, i) => {
      setTimeout(() => {
        setPronos((x) => {
          const p = { ...(x[m.id] ?? {}) };
          if (p.v === undefined) p.v = Math.random() < 0.5 ? 0 : 1;
          if (p.m === undefined || (p.m === AUTRE && !p.a?.trim())) { p.m = Math.floor(Math.random() * 4); delete p.a; }
          return { ...x, [m.id]: p };
        });
        setFlash((f) => [...f, m.id]);
        setTimeout(() => setFlash((f) => f.filter((id) => id !== m.id)), 1100);
        if (i === aRemplir.length - 1) {
          setExpress_(false);
          montrerToast(`⚡ Prono express : ${aRemplir.length} match${aRemplir.length > 1 ? "s" : ""} rempli${aRemplir.length > 1 ? "s" : ""} au hasard. Tu peux tout modifier.`);
        }
      }, 450 + i * 280);
    });
  }

  function montrerToast(t: string) {
    setToast(t);
    setTimeout(() => setToast(""), 3200);
  }

  async function enregistrer() {
    if (!compte) { window.location.href = urlConnexion; return; }
    setEtat("envoi"); setErreur("");
    const res = await fetch("/api/big-ticket", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k: cle, pronos }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.ok) { setEtat(""); setErreur(d.message ?? "Petit souci, réessaie."); if (res.status === 401) window.location.href = urlConnexion; return; }
    setEnregistre(JSON.stringify(pronos)); setStats(d.stats ?? stats); setEtat("ok");
  }

  const libelleBouton = verrou ? "Pronos fermés" : !compte ? "Se connecter pour valider" : etat === "envoi" ? "Enregistrement…"
    : !modifie && enregistre !== "{}" ? "✓ Big Ticket enregistré" : faits < MATCHS.length ? `Enregistrer (${faits}/${MATCHS.length})` : "Enregistrer mon Big Ticket";
  const boutonActif = !verrou && etat !== "envoi" && (!compte || (modifie && Object.keys(pronos).length > 0));

  const bouton = (style?: React.CSSProperties) => (
    <button type="button" onClick={enregistrer} disabled={!boutonActif}
      style={{ ...MANROPE(800), fontSize: 14, border: "none", borderRadius: 999, padding: "14px 18px", cursor: boutonActif ? "pointer" : "default",
        background: boutonActif ? RED : !modifie && enregistre !== "{}" ? "#E8F8EE" : "#eee", color: boutonActif ? "#fff" : !modifie && enregistre !== "{}" ? "#18A058" : "#999", ...style }}>
      {libelleBouton}
    </button>
  );

  const ticket = useMemo(() => MATCHS.map((m, i) => {
    const p = pronos[m.id] ?? {};
    const v = p.v === 0 ? m.ext : p.v === 1 ? m.dom : null;
    const s = p.m === AUTRE ? (p.a?.trim() ? `${p.a.trim()} (autre)` : null) : typeof p.m === "number" ? m.joueurs[p.m].nom : null;
    return { m, i, v, s };
  }), [pronos]);

  return (
    <>
    {attente && <Attente compte={compte} pronosCompte={initial} pronosLocal={pronos} urlConnexion={urlConnexion} />}
    <main inert={attente} aria-hidden={attente || undefined} style={{ background: BLACK, color: "#fff", paddingTop: 68 }}>
      {/* ---------- En-tête ---------- */}
      <section style={{ position: "relative", overflow: "hidden" }}>
        <div style={{ position: "relative", overflow: "hidden" }}>
        <div aria-hidden style={{ ...ANTON, position: "absolute", left: -20, bottom: -110, fontSize: 420, lineHeight: 1, color: "#131313", pointerEvents: "none", userSelect: "none" }}>25.12</div>
        <div className="bt-hero" style={{ position: "relative", maxWidth: 1440, margin: "0 auto", padding: "56px 80px 64px", display: "grid", gridTemplateColumns: "1fr 380px", gap: 48, alignItems: "center" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
              <div style={{ position: "relative", display: "flex", alignItems: "center", background: YELLOW, color: BLACK, borderRadius: 8, padding: "6px 14px 6px 20px" }}>
                <span style={{ position: "absolute", left: -8, top: "50%", width: 16, height: 16, marginTop: -8, borderRadius: 8, background: BLACK }} />
                <span style={{ position: "absolute", right: -8, top: "50%", width: 16, height: 16, marginTop: -8, borderRadius: 8, background: BLACK }} />
                <span style={{ ...ANTON, fontSize: 38, lineHeight: 1, textTransform: "uppercase" }}>Big Ticket</span>
                <span style={{ borderLeft: `2px dashed ${BLACK}`, height: 40, margin: "0 12px 0 16px" }} />
                <span style={{ ...MANROPE(800), fontSize: 10, lineHeight: 1.3, letterSpacing: 1 }}>N°01<br />25.12</span>
              </div>
              <span style={{ ...MANROPE(800), fontSize: 12, letterSpacing: 3, textTransform: "uppercase", color: RED }}>Christmas Edition · Vendredi 25 décembre</span>
            </div>
            <h1 style={{ ...ANTON, fontSize: "clamp(52px, 7vw, 104px)", lineHeight: 0.9, textTransform: "uppercase", margin: "22px 0 24px" }}>
              Tes pronos<br />pour les <span style={{ color: YELLOW }}>5 matchs</span><br />de <span style={{ color: RED }}>Noël</span>
            </h1>
            <p style={{ ...MANROPE(500), fontSize: 16, lineHeight: 1.6, color: "rgba(255,255,255,0.75)", maxWidth: 540 }}>
              Pour chaque match, choisis le vainqueur et le meilleur marqueur. Tout se verrouille au premier coup d&apos;envoi, le 25 décembre à 18h. Le meilleur score repart avec le sweat First Team.
            </p>
            <a href="#reglement" onClick={() => setReglement(true)} style={{ ...MANROPE(700), display: "inline-block", fontSize: 13, color: "rgba(255,255,255,0.6)", marginTop: 10, textDecoration: "underline", textUnderlineOffset: 3 }}>Lire le règlement</a>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 28, flexWrap: "wrap" }}>
              {r.pret && !r.ferme ? (
                <><Case n={r.j} label="Jours" rouge /><Case n={r.h} label="Heures" /><Case n={r.m} label="Min" /><Case n={r.s} label="Sec" jaune /></>
              ) : r.ferme ? (
                <span style={{ ...ANTON, fontSize: 28, textTransform: "uppercase", color: RED }}>Pronos fermés</span>
              ) : <div style={{ height: 72 }} />}
              {!verrou && (
                <span style={{ display: "flex", gap: 8, marginLeft: 8 }}>
                  <button type="button" onClick={express} className={express_ ? "bt-express-on" : undefined} style={{ ...MANROPE(800), fontSize: 13, padding: "11px 18px", borderRadius: 999, border: `1.5px solid ${express_ ? YELLOW : "#fff"}`, background: express_ ? YELLOW : "transparent", color: express_ ? BLACK : "#fff", cursor: "pointer", transition: "all .2s" }}>{express_ ? "⚡ Tirage en cours…" : "⚡ Prono express"}</button>
                  <button type="button" onClick={() => { setPronos({}); setEtat(""); }} style={{ ...MANROPE(800), fontSize: 13, padding: "11px 18px", borderRadius: 999, border: "1.5px solid #333", background: "transparent", color: "#888", cursor: "pointer" }}>Tout effacer</button>
                </span>
              )}
            </div>
          </div>

          <aside style={{ background: "#fff", color: BLACK, borderRadius: 16, overflow: "hidden", boxShadow: "0 30px 80px rgba(254,0,0,0.25)" }}>
            <div style={{ background: RED, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 20px" }}>
              <span style={{ ...ANTON, fontSize: 24, textTransform: "uppercase", color: BLACK }}>À gagner</span>
              <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase" }}>Pour le meilleur score</span>
            </div>
            <div style={{ position: "relative", padding: "18px 18px 8px" }}>
              <img src="/media/big-ticket/sweat-dos.jpg" alt="Le sweat First Team, vu de dos" style={{ display: "block", width: "100%", aspectRatio: "1 / 1", objectFit: "contain" }} />
              <img src="/media/big-ticket/sweat-face.jpg" alt="Le sweat First Team, vu de face" style={{ position: "absolute", right: 16, bottom: 12, width: 96, height: 96, objectFit: "contain", background: "#fff", border: "1px solid #ddd", borderRadius: 10 }} />
            </div>
            <div style={{ borderTop: "1px solid #eee", padding: "16px 20px 20px", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 10 }}>
              <div>
                <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "#666" }}>Capsule 10 ans</div>
                <div style={{ ...ANTON, fontSize: 32, lineHeight: 0.95, textTransform: "uppercase", marginTop: 6 }}>Le sweat<br />First Team</div>
              </div>
              <Link href="/shop" style={{ ...MANROPE(800), fontSize: 12.5, color: BLACK, textDecoration: "underline", whiteSpace: "nowrap" }}>Voir au Shop →</Link>
            </div>
          </aside>
        </div>
        </div>
        <div style={{ display: "flex", height: 5 }}>
          {[RED, BLACK, RED, YELLOW, BLUE, "#fff"].map((c, i) => <div key={i} style={{ flex: i === 1 ? 0.4 : 1, background: c }} />)}
        </div>
        <div style={{ background: compte ? "#141414" : YELLOW, color: compte ? "#fff" : BLACK }}>
          <div style={{ maxWidth: 1440, margin: "0 auto", padding: "14px 80px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }} className="bt-banner">
            {compte ? (
              <span style={{ ...MANROPE(700), fontSize: 14 }}>Connecté en tant que <strong style={{ color: YELLOW }}>@{compte.pseudo}</strong> · tes pronos sont enregistrés sur ton compte. {joueurs > 0 && <span style={{ color: "#888" }}>· {joueurs} joueur{joueurs > 1 ? "s" : ""} inscrit{joueurs > 1 ? "s" : ""}</span>}</span>
            ) : (
              <>
                <span style={{ ...MANROPE(700), fontSize: 14 }}>Tu joues en invité : connecte-toi pour enregistrer tes pronos et viser le sweat First Team.</span>
                <Link href={urlConnexion} style={{ ...MANROPE(800), fontSize: 14, background: BLACK, color: "#fff", padding: "11px 22px", borderRadius: 999 }}>Se connecter</Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ---------- Affiches ---------- */}
      <section id="affiches" className="bt-wrap" style={{ scrollMarginTop: 70, maxWidth: 1280, margin: "0 auto", padding: "56px 80px 64px", display: "grid", gridTemplateColumns: "1fr 330px", gap: 28, alignItems: "start" }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#888" }}>Heures de Paris · Extérieur @ Domicile</div>
          <h2 style={{ ...ANTON, fontSize: 48, lineHeight: 1, textTransform: "uppercase", margin: "10px 0 6px" }}>Les affiches de Noël</h2>
          <div className="bt-sub" style={{ ...MANROPE(600), fontSize: 14, color: "#999", marginBottom: 20, display: "flex", justifyContent: "space-between", gap: 10 }}>
            <span>Un clic sur l&apos;équipe gagnante, un clic sur le meilleur marqueur.</span>
            <span><strong style={{ color: YELLOW }}>{faits}/{MATCHS.length}</strong> complété{faits > 1 ? "s" : ""}</span>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {MATCHS.map((m, i) => <Affiche key={m.id} i={i + 1} m={m} p={pronos[m.id] ?? {}} stats={stats[m.id]} verrou={verrou} flash={flash.includes(m.id)} onChange={(p) => maj(m.id, p)} />)}
          </div>
        </div>

        <aside className="bt-ticket" style={{ position: "sticky", top: 90, background: "#fff", color: BLACK, borderRadius: 12, overflow: "hidden", marginTop: 84 }}>
          <div style={{ background: RED, color: "#fff", padding: "16px 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
            <h4 style={{ ...ANTON, fontSize: 28, lineHeight: 0.95, textTransform: "uppercase", margin: 0 }}>Ton Big<br />Ticket</h4>
            <span style={{ ...ANTON, fontSize: 16, lineHeight: 1, color: BLACK, textAlign: "right" }}>Christmas<br />Edition</span>
          </div>
          <ul style={{ listStyle: "none", padding: "8px 18px", margin: 0 }}>
            {ticket.map(({ m, i, v, s }) => (
              <li key={m.id} className={flash.includes(m.id) ? "bt-flash-li" : undefined} style={{ display: "flex", gap: 10, padding: "9px 0", borderBottom: "1px solid #eee" }}>
                <b style={{ ...MANROPE(800), width: 20, height: 20, borderRadius: 10, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: m.couleur, color: m.couleur === "#FED000" || m.couleur === "#F5F5F5" ? BLACK : "#fff", border: "1px solid #ddd" }}>{i + 1}</b>
                <div style={{ minWidth: 0 }}>
                  <small style={{ ...MANROPE(600), display: "block", fontSize: 10.5, color: "#888" }}>{m.ext} @ {m.dom}</small>
                  <strong style={{ ...ANTON, display: "block", fontSize: 16, textTransform: "uppercase", color: v ? BLACK : "#bbb" }}>{v ?? "Vainqueur à choisir"}</strong>
                  <em style={{ ...MANROPE(600), fontStyle: "normal", fontSize: 11, color: s ? "#555" : "#aaa" }}>{s ?? "Meilleur marqueur à choisir"}</em>
                </div>
              </li>
            ))}
          </ul>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 18px 4px" }}>
            <span style={{ ...MANROPE(800), fontSize: 12 }}>Points possibles</span>
            <span style={{ ...ANTON, fontSize: 28 }}>{pts} pts</span>
          </div>
          <div style={{ padding: "8px 18px 18px" }}>
            {bouton({ width: "100%" })}
            {erreur && <p style={{ ...MANROPE(700), fontSize: 12, color: "#C00", marginTop: 8 }}>{erreur}</p>}
            {!verrou && <p style={{ ...MANROPE(500), fontSize: 11.5, color: "#888", marginTop: 8, lineHeight: 1.5 }}>{compte ? "Modifiable jusqu'au 25 décembre, 18h. " : ""}En enregistrant, tu acceptes le <a href="#reglement" onClick={() => setReglement(true)} style={{ color: "#555", textDecoration: "underline" }}>règlement</a>.</p>}
          </div>
        </aside>
      </section>

      {/* ---------- Barème ---------- */}
      <section style={{ background: "#F4F4F4", color: BLACK }}>
        <div className="bt-bareme" style={{ maxWidth: 1280, margin: "0 auto", padding: "64px 80px 72px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center" }}>
          <div>
            <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: BLUE }}>Barème</div>
            <h2 style={{ ...ANTON, fontSize: "clamp(40px, 5vw, 56px)", lineHeight: 0.95, textTransform: "uppercase", margin: "10px 0 16px" }}>Comment on marque</h2>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.7, color: "#444" }}>
              Vainqueur et meilleur marqueur se jouent séparément : tu peux te tromper sur l&apos;un et marquer sur l&apos;autre. « Autre » rapporte plus parce que c&apos;est plus risqué. En cas d&apos;égalité, le joueur qui a trouvé le plus de meilleurs marqueurs passe devant.
            </p>
          </div>
          <div style={{ display: "grid", gap: 10 }}>
            {[[RED, "Juste vainqueur", BAREME.vainqueur], [YELLOW, "Bon meilleur marqueur", BAREME.marqueur], [BLUE, "« Autre » et c'est bien un autre joueur", BAREME.autre]].map(([c, t, n]) => (
              <div key={String(t)} style={{ background: "#fff", borderRadius: 10, padding: "16px 18px", display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ width: 10, height: 10, borderRadius: 5, background: String(c) }} />
                <span style={{ ...MANROPE(700), fontSize: 14, flex: 1 }}>{t}</span>
                <span style={{ ...ANTON, fontSize: 26 }}>+{n}</span>
              </div>
            ))}
            <div style={{ background: BLACK, color: "#fff", borderRadius: 10, padding: "16px 18px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ width: 10, height: 10, borderRadius: 5, background: "#3DDC84" }} />
              <span style={{ ...MANROPE(700), fontSize: 14, flex: 1 }}>Sans-faute : 5 vainqueurs sur 5</span>
              <span style={{ ...ANTON, fontSize: 26, color: YELLOW }}>+{BAREME.sansFaute}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Règlement (menu déroulant) ---------- */}
      <section id="reglement" style={{ background: "#fff", color: BLACK, scrollMarginTop: 80 }}>
        <div className="bt-regl" style={{ maxWidth: 900, margin: "0 auto", padding: "28px 80px 32px" }}>
          <details open={reglement} onToggle={(e) => setReglement((e.target as HTMLDetailsElement).open)} style={{ border: "1.5px solid #e2e2e2", borderRadius: 12 }}>
            <summary style={{ listStyle: "none", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, padding: "18px 22px" }}>
              <span>
                <span style={{ ...MANROPE(800), display: "block", fontSize: 10.5, letterSpacing: 2.5, textTransform: "uppercase", color: RED }}>Jeu gratuit sans obligation d&apos;achat</span>
                <span style={{ ...ANTON, display: "block", fontSize: 26, textTransform: "uppercase", marginTop: 4 }}>Règlement du jeu</span>
              </span>
              <span aria-hidden style={{ ...MANROPE(800), fontSize: 13, color: BLACK, display: "flex", alignItems: "center", gap: 8, whiteSpace: "nowrap" }}>
                {reglement ? "Fermer" : "Ouvrir"}
                <span style={{ display: "inline-block", transform: reglement ? "rotate(180deg)" : "none", transition: "transform .2s", fontSize: 12 }}>▼</span>
              </span>
            </summary>
            <div style={{ padding: "4px 22px 22px", borderTop: "1px solid #eee" }}>
              {BT_REGLEMENT.map((art) => (
                <div key={art.titre} style={{ paddingTop: 18 }}>
                  <h3 style={{ ...MANROPE(800), fontSize: 14.5, margin: "0 0 8px" }}>{art.titre}</h3>
                  {art.paragraphes.map((t, i) => <p key={i} style={{ ...MANROPE(500), fontSize: 13.5, lineHeight: 1.7, color: "#333", marginBottom: 8 }}>{t}</p>)}
                </div>
              ))}
            </div>
          </details>
        </div>
      </section>

      {toast && (
        <div role="status" className="bt-toast" style={{ ...MANROPE(800), position: "fixed", left: "50%", bottom: 28, transform: "translateX(-50%)", zIndex: 120, background: YELLOW, color: BLACK, fontSize: 14, padding: "13px 20px", borderRadius: 999, boxShadow: "0 14px 40px rgba(0,0,0,0.45)", maxWidth: "calc(100% - 28px)", textAlign: "center" }}>
          {toast}
        </div>
      )}

      {/* Barre mobile */}
      <div className="bt-barre" style={{ display: "none", position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 90, background: BLACK, borderTop: `3px solid ${RED}`, padding: "10px 14px", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div style={{ ...ANTON, fontSize: 17, textTransform: "uppercase", lineHeight: 1, whiteSpace: "nowrap" }}>Big Ticket · {faits}/{MATCHS.length}</div>
          <div style={{ ...MANROPE(700), fontSize: 12, color: YELLOW, marginTop: 3 }}>{pts} pts possibles</div>
        </div>
        {bouton({ padding: "11px 16px", fontSize: 13, whiteSpace: "nowrap" })}
      </div>

      <style>{`
        .bt-team:not(:disabled):hover { transform: translateY(-1px); }
        @keyframes btFlash { 0% { box-shadow: 0 0 0 0 rgba(254,208,0,0); transform: scale(1); } 25% { box-shadow: 0 0 0 4px rgba(254,208,0,.9), 0 0 40px rgba(254,208,0,.45); transform: scale(1.012); } 100% { box-shadow: 0 0 0 0 rgba(254,208,0,0); transform: scale(1); } }
        .bt-flash { animation: btFlash 1.1s ease-out; }
        @keyframes btFlashLi { 0% { background: rgba(254,208,0,0); } 25% { background: rgba(254,208,0,.45); } 100% { background: rgba(254,208,0,0); } }
        .bt-flash-li { animation: btFlashLi 1.1s ease-out; border-radius: 6px; }
        @keyframes btToast { from { opacity: 0; transform: translate(-50%, 16px); } to { opacity: 1; transform: translate(-50%, 0); } }
        .bt-toast { animation: btToast .3s ease-out; }
        @keyframes btPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.05); } }
        .bt-express-on { animation: btPulse .6s ease-in-out infinite; }
        @media (max-width: 1000px) {
          .bt-hero { grid-template-columns: 1fr !important; padding: 40px 20px 48px !important; }
          .bt-hero aside { max-width: 420px; }
          .bt-banner { padding: 14px 20px !important; }
          .bt-wrap { grid-template-columns: 1fr !important; padding: 40px 14px 120px !important; }
          .bt-ticket { display: none; }
          .bt-barre { display: flex !important; }
          .bt-bareme { grid-template-columns: 1fr !important; padding: 48px 20px 56px !important; }
          .bt-regl { padding: 24px 14px 120px !important; }
        }
        @media (max-width: 700px) {
          .bt-row { grid-template-columns: 1fr !important; }
          .bt-head h3 { flex-basis: calc(100% - 40px) !important; }
          .bt-meta { flex-basis: 100%; justify-content: space-between; }
          .bt-cm { display: none; }
          .bt-tn { font-size: 17px !important; }
          .bt-sub { flex-direction: column; gap: 4px; }
          .bt-case { width: 66px !important; height: 60px !important; }
          .bt-case-n { font-size: 28px !important; }
        }
      `}</style>
    </main>
    </>
  );
}
