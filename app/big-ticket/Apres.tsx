"use client";
// Big Ticket après le premier coup d'envoi : fenêtre « en attente des résultats » (avec mes pronos),
// puis la page de fin avec le grand gagnant, mes pronos, mon classement et le classement complet.
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AUTRE, BAREME, BT_RESULTATS, MATCHS, pointsPossibles, type Pronos, type Resultats, type Score } from "@/app/lib/big-ticket";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif", fontWeight: 400 };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const YELLOW = "#FED000";
const BLUE = "#002EFE";
const BLACK = "#0A0A0A";
const VERT = "#18A058";

export type VueResultats = {
  resultats: Resultats;
  total: number;
  classement: { rang: number; pseudo: string; pts: number; moi: boolean }[];
  gagnant: { pseudo: string; pts: number; pronos: Pronos; score: Score } | null;
  moi: { pseudo: string; rang: number | null; pronos: Pronos; score: Score } | null;
};

const vide = (p?: Pronos | null) => !p || !Object.keys(p).length;

function Badge({ petit }: { petit?: boolean }) {
  const t = petit ? 0.75 : 1;
  return (
    <div style={{ position: "relative", display: "inline-flex", alignItems: "center", background: YELLOW, color: BLACK, borderRadius: 8 * t, padding: `${6 * t}px ${14 * t}px ${6 * t}px ${20 * t}px` }}>
      <span style={{ position: "absolute", left: -8 * t, top: "50%", width: 16 * t, height: 16 * t, marginTop: -8 * t, borderRadius: 8 * t, background: BLACK }} />
      <span style={{ position: "absolute", right: -8 * t, top: "50%", width: 16 * t, height: 16 * t, marginTop: -8 * t, borderRadius: 8 * t, background: BLACK }} />
      <span style={{ ...ANTON, fontSize: 38 * t, lineHeight: 1, textTransform: "uppercase" }}>Big Ticket</span>
      <span style={{ borderLeft: `2px dashed ${BLACK}`, height: 40 * t, margin: `0 ${12 * t}px 0 ${16 * t}px` }} />
      <span style={{ ...MANROPE(800), fontSize: 10 * t, lineHeight: 1.3, letterSpacing: 1 }}>N°01<br />25.12</span>
    </div>
  );
}

function Marque({ ok }: { ok: boolean | null | undefined }) {
  if (ok === null || ok === undefined) return null;
  return (
    <span aria-label={ok ? "juste" : "faux"} style={{ ...MANROPE(800), display: "inline-flex", alignItems: "center", justifyContent: "center", width: 18, height: 18, borderRadius: 9, fontSize: 11, flexShrink: 0,
      background: ok ? "rgba(24,160,88,.14)" : "rgba(254,0,0,.1)", color: ok ? VERT : RED }}>{ok ? "✓" : "✕"}</span>
  );
}

/** Les 5 lignes d'un Big Ticket (sur fond blanc), avec, après la soirée, juste / faux, les points et le vrai résultat. */
export function Lignes({ pronos, resultats, score }: { pronos: Pronos; resultats?: Resultats; score?: Score }) {
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {MATCHS.map((m, i) => {
        const p = pronos[m.id] ?? {};
        const v = p.v === 0 ? m.ext : p.v === 1 ? m.dom : null;
        const s = p.m === AUTRE ? (p.a?.trim() ? `${p.a.trim()} (autre)` : null) : typeof p.m === "number" ? m.joueurs[p.m].nom : null;
        const d = score?.matchs[m.id];
        const r = resultats?.[m.id];
        return (
          <li key={m.id} style={{ display: "flex", gap: 10, padding: "10px 0", borderBottom: "1px solid #eee", alignItems: "flex-start" }}>
            <b style={{ ...MANROPE(800), width: 20, height: 20, borderRadius: 10, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: m.couleur, color: m.couleur === "#FED000" || m.couleur === "#F5F5F5" ? BLACK : "#fff", border: "1px solid #ddd", marginTop: 2 }}>{i + 1}</b>
            <div style={{ minWidth: 0, flex: 1 }}>
              <small style={{ ...MANROPE(600), display: "block", fontSize: 10.5, color: "#888" }}>{m.ext} @ {m.dom} · {m.date}</small>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                <strong style={{ ...ANTON, fontSize: 16, textTransform: "uppercase", color: v ? BLACK : "#bbb" }}>{v ?? "Pas de vainqueur choisi"}</strong>
                <Marque ok={d?.v} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                <em style={{ ...MANROPE(600), fontStyle: "normal", fontSize: 12, color: s ? "#444" : "#aaa" }}>{s ?? "Pas de meilleur marqueur choisi"}</em>
                <Marque ok={d?.m} />
              </div>
              {r && (
                <div style={{ ...MANROPE(600), fontSize: 11, color: "#888", marginTop: 4 }}>
                  Résultat : <b style={{ color: "#333" }}>{r.v === 0 ? m.ext : m.dom}</b> · {r.m.join(", ")}
                </div>
              )}
            </div>
            {d && <span style={{ ...ANTON, fontSize: 18, color: d.pts ? BLACK : "#ccc", whiteSpace: "nowrap" }}>+{d.pts}</span>}
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Fenêtre « En attente des résultats » ---------- */
export function Attente({ compte, pronosCompte, pronosLocal, urlConnexion }: { compte: { pseudo: string } | null; pronosCompte: Pronos | null; pronosLocal: Pronos; urlConnexion: string }) {
  const router = useRouter();
  // À partir de 8h le 26/12 : on recharge régulièrement pour passer aux résultats dès qu'ils sont publiés.
  useEffect(() => {
    const t = setInterval(() => { if (Date.now() >= +BT_RESULTATS) router.refresh(); }, 60_000);
    return () => clearInterval(t);
  }, [router]);
  useEffect(() => { const o = document.body.style.overflow; document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = o; }; }, []);

  const pronos = compte ? pronosCompte : vide(pronosLocal) ? null : pronosLocal;
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="bt-attente-titre"
      style={{ position: "fixed", inset: 0, zIndex: 99, background: "rgba(10,10,10,0.82)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)", overflowY: "auto", padding: "96px 16px 40px" }}>
      <div style={{ maxWidth: 880, margin: "0 auto", background: BLACK, color: "#fff", borderRadius: 14, overflow: "hidden", border: "1px solid #222", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
        <div style={{ display: "flex", height: 5 }}>
          <div style={{ flex: 1, background: RED }} /><div style={{ flex: 1, background: YELLOW }} /><div style={{ flex: 1, background: BLUE }} />
        </div>
        <div className="bt-att" style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 32, padding: "34px 34px 36px", alignItems: "start" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
              <Badge petit />
              <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: RED }}>Christmas Edition</span>
            </div>
            <span style={{ ...MANROPE(800), display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, letterSpacing: 2, textTransform: "uppercase", color: "rgba(255,255,255,.6)", marginTop: 26 }}>
              <span aria-hidden style={{ width: 9, height: 9, borderRadius: 5, background: RED, animation: "btLive 1.2s ease-in-out infinite" }} />
              Pronos fermés
            </span>
            <h1 id="bt-attente-titre" style={{ ...ANTON, fontSize: "clamp(40px, 6vw, 64px)", lineHeight: 0.92, textTransform: "uppercase", margin: "10px 0 16px" }}>
              En attente des <span style={{ color: YELLOW }}>résultats</span> de la soirée
            </h1>
            <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,.72)", marginBottom: 20 }}>
              Les pronos sont fermés depuis le premier coup d&apos;envoi. Place aux matchs : on compte les points dès la fin de la soirée NBA.
            </p>
            <div style={{ display: "grid", gap: 6, marginBottom: 22 }}>
              {MATCHS.map((m) => (
                <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, background: "#141414", border: "1px solid #232323", borderLeft: `4px solid ${m.couleur}`, borderRadius: 8, padding: "8px 12px" }}>
                  <span style={{ ...ANTON, fontSize: 15, textTransform: "uppercase", flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.ext} <span style={{ color: "#555" }}>@</span> {m.dom}</span>
                  <span style={{ ...MANROPE(700), fontSize: 12, color: "#999", whiteSpace: "nowrap" }}>{m.date}</span>
                </div>
              ))}
            </div>
            <div style={{ ...MANROPE(800), display: "inline-block", background: YELLOW, color: BLACK, fontSize: 14, borderRadius: 999, padding: "11px 18px" }}>
              Résultats et classement le 26 décembre à 8h
            </div>
          </div>

          <aside style={{ background: "#fff", color: BLACK, borderRadius: 12, overflow: "hidden" }}>
            <div style={{ background: RED, color: "#fff", padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
              <h2 style={{ ...ANTON, fontSize: 26, lineHeight: 0.95, textTransform: "uppercase", margin: 0 }}>Mes<br />pronos</h2>
              {compte && <span style={{ ...MANROPE(800), fontSize: 12, color: BLACK }}>@{compte.pseudo}</span>}
            </div>
            <div style={{ padding: "6px 18px 18px" }}>
              {pronos ? (
                <>
                  <Lignes pronos={pronos} />
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 10 }}>
                    <span style={{ ...MANROPE(800), fontSize: 12 }}>Points possibles</span>
                    <span style={{ ...ANTON, fontSize: 26 }}>{pointsPossibles(pronos)} pts</span>
                  </div>
                  {!compte && (
                    <p style={{ ...MANROPE(600), fontSize: 12, color: "#777", lineHeight: 1.5, marginTop: 8 }}>
                      Pronos gardés dans ce navigateur, sans compte : ils ne comptent pas pour le classement. <Link href={urlConnexion} style={{ color: BLACK, textDecoration: "underline" }}>Se connecter</Link>
                    </p>
                  )}
                </>
              ) : compte ? (
                <p style={{ ...MANROPE(600), fontSize: 14, color: "#555", lineHeight: 1.6, padding: "14px 0 4px" }}>
                  Tu n&apos;as pas enregistré de Big Ticket pour cette édition. Rendez-vous au prochain !
                </p>
              ) : (
                <div style={{ padding: "14px 0 4px" }}>
                  <p style={{ ...MANROPE(600), fontSize: 14, color: "#555", lineHeight: 1.6, marginBottom: 14 }}>Connecte-toi pour retrouver ton Big Ticket.</p>
                  <Link href={urlConnexion} style={{ ...MANROPE(800), display: "inline-block", fontSize: 14, background: BLACK, color: "#fff", padding: "11px 22px", borderRadius: 999 }}>Se connecter</Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
      <style>{`@keyframes btLive{0%,100%{opacity:1}50%{opacity:.25}}@media (max-width: 820px){.bt-att{grid-template-columns:1fr !important;padding:26px 20px 28px !important}}`}</style>
    </div>
  );
}

/* ---------- Page de fin : le grand gagnant, mes pronos et mon classement, le classement complet ---------- */
const Lisere = () => (
  <div style={{ display: "flex", height: 5 }}>
    <div style={{ flex: 1, background: RED }} /><div style={{ flex: 1, background: YELLOW }} /><div style={{ flex: 1, background: BLUE }} />
  </div>
);

export function Fin({ vue, compte, urlConnexion }: { vue: VueResultats; compte: { pseudo: string } | null; urlConnexion: string }) {
  const [tout, setTout] = useState(false);
  const { gagnant, moi, classement, total, resultats } = vue;
  const affiches = tout ? classement : classement.slice(0, 10);

  return (
    <main style={{ background: BLACK, color: "#fff", paddingTop: 68 }}>
      {/* En-tête */}
      <section>
        <div className="bt-fin-hero" style={{ maxWidth: 1280, margin: "0 auto", padding: "52px 80px 48px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <Badge />
            <span style={{ ...MANROPE(800), fontSize: 12, letterSpacing: 3, textTransform: "uppercase", color: RED }}>Christmas Edition · Résultats</span>
          </div>
          <h1 style={{ ...ANTON, fontSize: "clamp(48px, 7vw, 100px)", lineHeight: 0.9, textTransform: "uppercase", margin: "24px 0 14px" }}>
            Fin du Big Ticket<br /><span style={{ color: YELLOW }}>Christmas Edition</span>
          </h1>
          <p style={{ ...ANTON, fontSize: "clamp(24px, 3vw, 36px)", textTransform: "uppercase", margin: 0 }}>
            Merci d&apos;avoir participé <span style={{ color: RED }}>!</span>
          </p>
          <p style={{ ...MANROPE(600), fontSize: 15, color: "rgba(255,255,255,.6)", marginTop: 8 }}>{total} Big Ticket{total > 1 ? "s" : ""} en jeu pour les 5 matchs de Noël.</p>
        </div>
        <Lisere />
      </section>

      {/* Le grand gagnant, en grand */}
      <section className="bt-g-wrap" style={{ maxWidth: 1280, margin: "0 auto", padding: "56px 80px 0" }}>
        <div className="bt-gagnant" style={{ background: YELLOW, color: BLACK, borderRadius: 18, padding: "48px 48px", display: "grid", gridTemplateColumns: "1fr 420px", gap: 44, alignItems: "center", boxShadow: "0 30px 90px rgba(254,208,0,.22)" }}>
          {gagnant ? (
            <>
              <div style={{ minWidth: 0 }}>
                <div style={{ ...MANROPE(800), fontSize: 12, letterSpacing: 3, textTransform: "uppercase" }}>🏆 Le grand gagnant est</div>
                <div className="bt-g-pseudo" style={{ ...ANTON, fontSize: "clamp(60px, 9vw, 140px)", lineHeight: 0.92, textTransform: "uppercase", margin: "12px 0 18px", wordBreak: "break-word" }}>@{gagnant.pseudo}</div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <span style={{ ...ANTON, fontSize: 30, background: BLACK, color: YELLOW, borderRadius: 999, padding: "8px 22px", lineHeight: 1.1 }}>{gagnant.pts} pts</span>
                  {gagnant.score.sansFaute && <span style={{ ...MANROPE(800), fontSize: 13, background: "#fff", borderRadius: 999, padding: "10px 16px" }}>Sans-faute : 5 vainqueurs sur 5</span>}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28 }}>
                  <img src="/media/big-ticket/sweat-dos.jpg" alt="Le sweat First Team, vu de dos" style={{ width: 120, height: 120, objectFit: "contain", background: "#fff", borderRadius: 12, flexShrink: 0 }} />
                  <p style={{ ...MANROPE(700), fontSize: 16, lineHeight: 1.5, margin: 0, maxWidth: 360 }}>
                    Repart avec le <b>sweat First Team</b>{" "}de la capsule 10 ans. Bravo, et merci d&apos;avoir joué !
                  </p>
                </div>
              </div>
              <div style={{ background: "#fff", borderRadius: 14, overflow: "hidden", boxShadow: "0 24px 60px rgba(0,0,0,.18)" }}>
                <div style={{ background: BLACK, color: "#fff", padding: "12px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ ...ANTON, fontSize: 20, textTransform: "uppercase" }}>Ses pronos</span>
                  <span style={{ ...MANROPE(800), fontSize: 12, color: YELLOW }}>@{gagnant.pseudo}</span>
                </div>
                <div style={{ padding: "4px 18px 16px" }}>
                  <Lignes pronos={gagnant.pronos} resultats={resultats} score={gagnant.score} />
                  {gagnant.score.sansFaute && <Bonus />}
                </div>
              </div>
            </>
          ) : <p style={{ ...ANTON, fontSize: 32, textTransform: "uppercase" }}>Aucun Big Ticket enregistré.</p>}
        </div>
      </section>

      {/* Mes pronos et mon classement */}
      <section className="bt-fin-wrap" style={{ maxWidth: 1280, margin: "0 auto", padding: "28px 80px 32px" }}>
        <div style={{ background: "#fff", color: BLACK, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ background: RED, color: "#fff", padding: "14px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <h2 style={{ ...ANTON, fontSize: 26, lineHeight: 1, textTransform: "uppercase", margin: 0 }}>Tes pronos et ton classement</h2>
            {compte && <span style={{ ...MANROPE(800), fontSize: 12, color: BLACK }}>@{compte.pseudo}</span>}
          </div>
          {moi ? (
            <div className="bt-moi" style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 28, padding: "22px 22px 20px", alignItems: "start" }}>
              <div style={{ display: "grid", gap: 10 }}>
                <div style={{ background: BLACK, color: "#fff", borderRadius: 10, padding: "16px 18px" }}>
                  <div style={{ ...MANROPE(800), fontSize: 10.5, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,.55)" }}>Ton classement</div>
                  <div style={{ ...ANTON, fontSize: 48, lineHeight: 1, color: YELLOW, marginTop: 6 }}>{moi.rang ? `${moi.rang}${moi.rang === 1 ? "er" : "e"}` : "—"}</div>
                </div>
                <div style={{ background: "#F4F4F4", borderRadius: 10, padding: "16px 18px" }}>
                  <div style={{ ...MANROPE(800), fontSize: 10.5, letterSpacing: 1.5, textTransform: "uppercase", color: "#777" }}>Tes points</div>
                  <div style={{ ...ANTON, fontSize: 48, lineHeight: 1, marginTop: 6 }}>{moi.score.pts}<span style={{ fontSize: 20, color: "#888" }}> pts</span></div>
                </div>
                <div style={{ ...MANROPE(700), fontSize: 13, color: "#666" }}>{moi.score.vainqueurs}/5 vainqueurs · {moi.score.marqueurs}/5 meilleurs marqueurs</div>
              </div>
              <div>
                <Lignes pronos={moi.pronos} resultats={resultats} score={moi.score} />
                {moi.score.sansFaute && <Bonus />}
              </div>
            </div>
          ) : compte ? (
            <p style={{ ...MANROPE(600), fontSize: 14, color: "#555", lineHeight: 1.6, padding: 20 }}>Tu n&apos;avais pas de Big Ticket enregistré pour cette édition. Rendez-vous au prochain !</p>
          ) : (
            <div style={{ padding: 20 }}>
              <p style={{ ...MANROPE(600), fontSize: 14, color: "#555", lineHeight: 1.6, marginBottom: 14 }}>Connecte-toi pour voir tes pronos, tes points et ton classement.</p>
              <Link href={urlConnexion} style={{ ...MANROPE(800), display: "inline-block", fontSize: 14, background: BLACK, color: "#fff", padding: "11px 22px", borderRadius: 999 }}>Se connecter</Link>
            </div>
          )}
        </div>
      </section>

      {/* Classement complet */}
      <section className="bt-fin-wrap2" style={{ maxWidth: 1280, margin: "0 auto", padding: "0 80px 80px" }}>
        <div style={{ background: "#141414", border: "1px solid #232323", borderRadius: 14, padding: "24px 24px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
            <h2 style={{ ...ANTON, fontSize: 36, textTransform: "uppercase", margin: 0 }}>Le classement</h2>
            <span style={{ ...MANROPE(600), fontSize: 12.5, color: "#888" }}>Égalité : meilleurs marqueurs, puis vainqueurs, puis Big Ticket enregistré le plus tôt</span>
          </div>
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {affiches.map((l) => (
              <li key={l.rang} style={{ display: "flex", alignItems: "center", gap: 14, padding: "9px 12px", borderRadius: 8, background: l.moi ? "rgba(254,208,0,.14)" : l.rang % 2 ? "transparent" : "#181818", border: l.moi ? `1px solid ${YELLOW}` : "1px solid transparent" }}>
                <span style={{ ...ANTON, fontSize: 18, width: 40, color: l.rang === 1 ? YELLOW : l.rang <= 3 ? "#fff" : "#777" }}>{l.rang}</span>
                <span style={{ ...MANROPE(700), fontSize: 15, flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>@{l.pseudo}{l.moi ? <span style={{ color: YELLOW }}> · toi</span> : ""}</span>
                <span style={{ ...ANTON, fontSize: 18 }}>{l.pts} pts</span>
              </li>
            ))}
          </ol>
          {classement.length > 10 && (
            <button type="button" onClick={() => setTout(!tout)} style={{ ...MANROPE(800), marginTop: 14, fontSize: 13, padding: "10px 18px", borderRadius: 999, border: "1.5px solid #444", background: "transparent", color: "#fff", cursor: "pointer" }}>
              {tout ? "Voir seulement le top 10" : `Voir tout le classement (${classement.length})`}
            </button>
          )}
          <p style={{ ...MANROPE(500), fontSize: 12.5, color: "#777", marginTop: 16, lineHeight: 1.6 }}>
            Le gagnant est prévenu par email à l&apos;adresse de son compte First Team. Merci à toutes et à tous, et rendez-vous au prochain Big Ticket !
          </p>
        </div>
      </section>
      <style>{`@media (max-width: 1000px){.bt-fin-hero{padding:40px 20px 40px !important}.bt-g-wrap{padding:28px 14px 0 !important}.bt-gagnant{grid-template-columns:1fr !important;padding:28px 18px !important;gap:24px !important}.bt-fin-wrap{padding-top:20px !important}.bt-fin-wrap{padding:36px 14px 24px !important}.bt-moi{grid-template-columns:1fr !important}.bt-fin-wrap2{padding:0 14px 60px !important}}`}</style>
    </main>
  );
}

function Bonus() {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: BLACK, color: "#fff", borderRadius: 8, padding: "8px 12px", marginTop: 10 }}>
      <span style={{ ...MANROPE(800), fontSize: 12 }}>Bonus sans-faute · 5 vainqueurs sur 5</span>
      <span style={{ ...ANTON, fontSize: 18, color: YELLOW }}>+{BAREME.sansFaute}</span>
    </div>
  );
}
