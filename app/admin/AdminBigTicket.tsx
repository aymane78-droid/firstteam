"use client";
// Admin · Big Ticket : saisie des résultats officiels (avec aperçu du classement en direct),
// tous les pronos des joueurs (recherche, export CSV) et les tendances de la commu.
import { useMemo, useState } from "react";
import { AUTRE, BT_RESULTATS, MATCHS, autreJuste, norm, ordreClassement, resultatsComplets, score, type Pronos, type Resultat, type Resultats } from "@/app/lib/big-ticket";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const YELLOW = "#FED000";
const BLACK = "#0A0A0A";
const CARTE: React.CSSProperties = { background: "#121212", border: "1px solid #222", borderRadius: 12, padding: "18px 20px" };
const PETIT: React.CSSProperties = { ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.55)" };

export type JoueurBT = { id: string; pseudo: string; email: string; maj: string; pronos: Pronos };
type Saisie = Record<string, { v?: 0 | 1; m: string[]; autres: string; acceptes: string[] }>;

const dateHeure = (iso: string) => (iso ? new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Paris" }) : "—");
const texteProno = (m: (typeof MATCHS)[number], p?: Pronos[string]) => {
  if (!p) return "";
  const v = p.v === 0 ? m.ext : p.v === 1 ? m.dom : "?";
  const s = p.m === AUTRE ? `${p.a ?? ""} (autre)` : typeof p.m === "number" ? m.joueurs[p.m].nom : "?";
  return `${v} · ${s}`;
};

function versSaisie(r: Resultats | null): Saisie {
  return Object.fromEntries(MATCHS.map((m) => {
    const x = r?.[m.id];
    const proposes = m.joueurs.map((j) => j.nom);
    return [m.id, { v: x?.v, m: (x?.m ?? []).filter((n) => proposes.includes(n)), autres: (x?.m ?? []).filter((n) => !proposes.includes(n)).join(", "), acceptes: x?.acceptes ?? [] }];
  }));
}

function versResultats(s: Saisie): Resultats {
  const out: Resultats = {};
  for (const m of MATCHS) {
    const x = s[m.id];
    if (x?.v !== 0 && x?.v !== 1) continue;
    const autres = x.autres.split(",").map((n) => n.trim()).filter(Boolean);
    out[m.id] = { v: x.v, m: [...x.m, ...autres], acceptes: x.acceptes } as Resultat;
  }
  return out;
}

function telecharger(nom: string, contenu: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function AdminBigTicket({ cle, cleJeu, joueurs, resultats0 }: { cle: string; cleJeu: string; joueurs: JoueurBT[]; resultats0: Resultats | null }) {
  const [saisie, setSaisie] = useState<Saisie>(() => versSaisie(resultats0));
  const [enregistre, setEnregistre] = useState(JSON.stringify(versResultats(versSaisie(resultats0))));
  const [msg, setMsg] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [q, setQ] = useState("");
  const [ouvert, setOuvert] = useState<"resultats" | "pronos" | "tendances">(resultats0 ? "resultats" : "pronos");

  const resultats = useMemo(() => versResultats(saisie), [saisie]);
  const complets = resultatsComplets(resultats);
  const modifie = JSON.stringify(resultats) !== enregistre;

  // Classement en direct avec la saisie en cours (même calcul que le site).
  const classement = useMemo(() => {
    if (!Object.keys(resultats).length) return [];
    return joueurs.map((j) => { const s = score(j.pronos, resultats); return { ...j, pts: s.pts, marqueurs: s.marqueurs, vainqueurs: s.vainqueurs }; }).sort(ordreClassement);
  }, [joueurs, resultats]);

  // Réponses « Autre » tapées par les joueurs, par match.
  const autresTapes = useMemo(() => Object.fromEntries(MATCHS.map((m) => {
    const c = new Map<string, number>();
    for (const j of joueurs) { const p = j.pronos[m.id]; if (p?.m === AUTRE && p.a?.trim()) c.set(p.a.trim(), (c.get(p.a.trim()) ?? 0) + 1); }
    return [m.id, [...c].sort((a, b) => b[1] - a[1])];
  })), [joueurs]);

  const tendances = useMemo(() => MATCHS.map((m) => {
    let ext = 0, dom = 0; const marq = new Map<string, number>();
    for (const j of joueurs) {
      const p = j.pronos[m.id];
      if (p?.v === 0) ext++; else if (p?.v === 1) dom++;
      if (typeof p?.m === "number") { const n = p.m === AUTRE ? "Autre" : m.joueurs[p.m].nom; marq.set(n, (marq.get(n) ?? 0) + 1); }
    }
    const tot = ext + dom || 1;
    return { m, ext: Math.round((ext / tot) * 100), dom: Math.round((dom / tot) * 100), n: ext + dom, marq: [...marq].sort((a, b) => b[1] - a[1]).slice(0, 5) };
  }), [joueurs]);

  const maj = (id: string, f: (x: Saisie[string]) => Saisie[string]) => { setSaisie((s) => ({ ...s, [id]: f(s[id]) })); setMsg(""); };

  async function enregistrer() {
    setEnvoi(true); setMsg("");
    const r = await fetch("/api/admin/big-ticket", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k: cle, resultats }) });
    const d = await r.json().catch(() => ({}));
    setEnvoi(false);
    if (!d.ok) { setMsg(d.message ?? "L'enregistrement a échoué."); return; }
    setEnregistre(JSON.stringify(resultats));
    setMsg(d.complets ? `Résultats enregistrés, classement calculé (${d.joueurs} joueurs).` : "Résultats enregistrés (incomplets : pas encore de classement).");
  }

  function csv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const tete = ["rang", "pseudo", "email", "points", "enregistre_le", ...MATCHS.map((m) => `${m.ext} @ ${m.dom}`)];
    const liste = classement.length ? classement : joueurs;
    const corps = liste.map((j, i) => [classement.length ? String(i + 1) : "", j.pseudo, j.email, "pts" in j ? String(j.pts) : "", dateHeure(j.maj), ...MATCHS.map((m) => texteProno(m, j.pronos[m.id]))].map(esc).join(";"));
    telecharger(`big-ticket-noel-2026-${new Date().toISOString().slice(0, 10)}.csv`, "\uFEFF" + [tete.join(";"), ...corps].join("\r\n"));
  }

  const visibles = useMemo(() => {
    const s = q.trim().toLowerCase();
    return joueurs.filter((j) => !s || j.pseudo.toLowerCase().includes(s) || j.email.includes(s)).sort((a, b) => b.maj.localeCompare(a.maj));
  }, [joueurs, q]);

  const btn: React.CSSProperties = { ...MANROPE(800), fontSize: 13, padding: "10px 16px", borderRadius: 999, cursor: "pointer", border: "1.5px solid rgba(255,255,255,0.25)", background: "transparent", color: "#fff" };
  const onglet = (id: typeof ouvert, label: string) => (
    <button type="button" onClick={() => setOuvert(id)} style={{ ...btn, background: ouvert === id ? "#fff" : "transparent", color: ouvert === id ? BLACK : "#fff", borderColor: ouvert === id ? "#fff" : "rgba(255,255,255,0.25)" }}>{label}</button>
  );
  const apercu = `/big-ticket?k=${cleJeu}&phase=resultats`;

  return (
    <section style={{ marginBottom: 40 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
        <h2 style={{ ...ANTON, fontSize: 40, lineHeight: 1, textTransform: "uppercase", margin: 0 }}>Big Ticket <span style={{ color: YELLOW }}>· Christmas Edition</span></h2>
        <span style={{ ...MANROPE(700), fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{joueurs.length} Big Ticket{joueurs.length > 1 ? "s" : ""} enregistré{joueurs.length > 1 ? "s" : ""}</span>
      </div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {onglet("resultats", "Résultats & classement")}
        {onglet("pronos", "Pronos des joueurs")}
        {onglet("tendances", "Tendances")}
        <button type="button" onClick={csv} style={{ ...btn, background: RED, borderColor: RED }}>⬇ Export CSV</button>
      </div>

      {ouvert === "resultats" && (
        <div className="adm-2col" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 12, alignItems: "start" }}>
          <div style={{ ...CARTE, display: "grid", gap: 14 }}>
            <div style={PETIT}>Résultats officiels · publiés sur le site le {dateHeure(BT_RESULTATS.toISOString())}</div>
            {MATCHS.map((m, i) => {
              const x = saisie[m.id];
              const res = resultats[m.id];
              return (
                <div key={m.id} style={{ borderLeft: `4px solid ${m.couleur}`, background: "#181818", borderRadius: 8, padding: "12px 14px" }}>
                  <div style={{ ...ANTON, fontSize: 17, textTransform: "uppercase", marginBottom: 8 }}>#{i + 1} {m.ext} @ {m.dom}</div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
                    <span style={{ ...MANROPE(700), fontSize: 12, color: "#999", alignSelf: "center", width: 80 }}>Vainqueur</span>
                    {([0, 1] as const).map((c) => (
                      <button key={c} type="button" onClick={() => maj(m.id, (y) => ({ ...y, v: c }))}
                        style={{ ...MANROPE(800), fontSize: 13, padding: "7px 14px", borderRadius: 999, cursor: "pointer", border: "1.5px solid", borderColor: x.v === c ? YELLOW : "#333", background: x.v === c ? YELLOW : "transparent", color: x.v === c ? BLACK : "#ddd" }}>
                        {c === 0 ? m.ext : m.dom}
                      </button>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
                    <span style={{ ...MANROPE(700), fontSize: 12, color: "#999", width: 80 }}>Meilleur(s) marqueur(s)</span>
                    {m.joueurs.map((jr) => {
                      const sel = x.m.includes(jr.nom);
                      return (
                        <button key={jr.nom} type="button" onClick={() => maj(m.id, (y) => ({ ...y, m: sel ? y.m.filter((n) => n !== jr.nom) : [...y.m, jr.nom] }))}
                          style={{ ...MANROPE(700), fontSize: 12.5, padding: "6px 11px", borderRadius: 999, cursor: "pointer", border: "1.5px solid", borderColor: sel ? "#fff" : "#333", background: sel ? "#fff" : "transparent", color: sel ? BLACK : "#ddd" }}>
                          {jr.court}
                        </button>
                      );
                    })}
                    <input value={x.autres} onChange={(e) => maj(m.id, (y) => ({ ...y, autres: e.target.value }))} placeholder="Autre joueur (nom complet)"
                      style={{ ...MANROPE(600), fontSize: 12.5, padding: "7px 12px", borderRadius: 999, border: "1.5px dashed #444", background: "transparent", color: "#fff", minWidth: 190, outline: "none" }} />
                  </div>
                  {autresTapes[m.id].length > 0 && (
                    <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #262626" }}>
                      <div style={{ ...MANROPE(700), fontSize: 11.5, color: "#888", marginBottom: 6 }}>Réponses « Autre » des joueurs (✓ = comptée juste, clic pour valider à la main)</div>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {autresTapes[m.id].map(([nom, n]) => {
                          const accepte = x.acceptes.some((a) => norm(a) === norm(nom));
                          const juste = res ? autreJuste(m, res, nom) : false;
                          return (
                            <button key={nom} type="button" onClick={() => maj(m.id, (y) => ({ ...y, acceptes: accepte ? y.acceptes.filter((a) => norm(a) !== norm(nom)) : [...y.acceptes, nom] }))}
                              style={{ ...MANROPE(700), fontSize: 12, padding: "5px 10px", borderRadius: 999, cursor: "pointer", border: "1px solid", borderColor: juste ? "#3DDC84" : "#333", background: juste ? "rgba(61,220,132,.12)" : "transparent", color: juste ? "#3DDC84" : "#bbb" }}>
                              {juste ? "✓ " : ""}{nom} · {n}{accepte ? " (validé)" : ""}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button type="button" onClick={enregistrer} disabled={envoi || !modifie}
                style={{ ...btn, background: modifie ? RED : "transparent", borderColor: modifie ? RED : "#333", color: modifie ? "#fff" : "#777", cursor: modifie ? "pointer" : "default" }}>
                {envoi ? "Enregistrement…" : modifie ? "Enregistrer les résultats" : "✓ Résultats enregistrés"}
              </button>
              <a href={apercu} target="_blank" rel="noopener noreferrer" style={{ ...MANROPE(800), fontSize: 13, color: YELLOW, textDecoration: "underline" }}>Aperçu de la page résultats ↗</a>
              {msg && <span style={{ ...MANROPE(700), fontSize: 13, color: msg.includes("échoué") || msg.includes("souci") ? "#FF5A5A" : "#3DDC84" }}>{msg}</span>}
            </div>
            {!complets && <div style={{ ...MANROPE(600), fontSize: 12.5, color: "#999" }}>Tant que les 5 matchs ne sont pas complets (vainqueur + meilleur marqueur), la page reste sur « En attente des résultats ».</div>}
          </div>

          <div style={CARTE}>
            <div style={{ ...PETIT, marginBottom: 12 }}>Classement {modifie ? "(aperçu avec la saisie en cours)" : ""}</div>
            {classement.length === 0 ? <div style={{ ...MANROPE(600), fontSize: 13, color: "#888" }}>Saisis au moins un résultat pour voir le classement.</div> : (
              <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {classement.slice(0, 15).map((j, i) => (
                  <li key={j.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "8px 0", borderBottom: "1px solid #222" }}>
                    <span style={{ ...ANTON, fontSize: 18, width: 30, color: i === 0 ? YELLOW : "#888" }}>{i + 1}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>
                      <span style={{ ...MANROPE(800), fontSize: 14, display: "block" }}>@{j.pseudo}</span>
                      <span style={{ ...MANROPE(500), fontSize: 11.5, color: "#888", display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.email} · {j.marqueurs} marq. · {j.vainqueurs} vainq. · {dateHeure(j.maj)}</span>
                    </span>
                    <span style={{ ...ANTON, fontSize: 20 }}>{j.pts}</span>
                  </li>
                ))}
              </ol>
            )}
            {classement[0] && complets && (
              <div style={{ marginTop: 14, background: YELLOW, color: BLACK, borderRadius: 10, padding: "12px 14px", ...MANROPE(700), fontSize: 13, lineHeight: 1.5 }}>
                Gagnant : <b>@{classement[0].pseudo}</b> ({classement[0].email}). À prévenir par email sous 7 jours (voir le règlement).
              </div>
            )}
          </div>
        </div>
      )}

      {ouvert === "pronos" && (
        <div style={CARTE}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un pseudo ou un email…"
            style={{ ...MANROPE(600), fontSize: 14, padding: "10px 14px", borderRadius: 999, border: "1.5px solid #333", background: "#0d0d0d", color: "#fff", width: "100%", maxWidth: 360, outline: "none", marginBottom: 14 }} />
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", ...MANROPE(600), fontSize: 12.5 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "rgba(255,255,255,0.55)" }}>
                  <th style={{ padding: "8px 10px" }}>Joueur</th>
                  <th style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>Enregistré le</th>
                  {MATCHS.map((m, i) => <th key={m.id} style={{ padding: "8px 10px", whiteSpace: "nowrap", borderLeft: `3px solid ${m.couleur}` }}>#{i + 1} {m.ext.split(" ")[0]} @ {m.dom.split(" ")[0]}</th>)}
                </tr>
              </thead>
              <tbody>
                {visibles.map((j) => (
                  <tr key={j.id} style={{ borderTop: "1px solid #222" }}>
                    <td style={{ padding: "8px 10px" }}><b style={{ display: "block" }}>@{j.pseudo}</b><span style={{ color: "#888", fontSize: 11.5 }}>{j.email}</span></td>
                    <td style={{ padding: "8px 10px", whiteSpace: "nowrap", color: "#aaa" }}>{dateHeure(j.maj)}</td>
                    {MATCHS.map((m) => {
                      const p = j.pronos[m.id];
                      return (
                        <td key={m.id} style={{ padding: "8px 10px", whiteSpace: "nowrap" }}>
                          {p ? <><b style={{ display: "block" }}>{p.v === 0 ? m.ext : p.v === 1 ? m.dom : "—"}</b><span style={{ color: "#aaa" }}>{p.m === AUTRE ? `${p.a ?? ""} (autre)` : typeof p.m === "number" ? m.joueurs[p.m].court : "—"}</span></> : <span style={{ color: "#555" }}>—</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                {visibles.length === 0 && <tr><td colSpan={7} style={{ padding: 20, color: "#888" }}>Aucun Big Ticket.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {ouvert === "tendances" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {tendances.map(({ m, ext, dom, n, marq }) => (
            <div key={m.id} style={{ ...CARTE, borderLeft: `4px solid ${m.couleur}` }}>
              <div style={{ ...ANTON, fontSize: 17, textTransform: "uppercase", marginBottom: 10 }}>{m.ext} @ {m.dom}</div>
              <div style={{ display: "flex", height: 26, borderRadius: 6, overflow: "hidden", ...MANROPE(800), fontSize: 12 }}>
                <div style={{ width: `${n ? ext : 50}%`, background: "#fff", color: BLACK, display: "flex", alignItems: "center", paddingLeft: 8, whiteSpace: "nowrap" }}>{n ? `${ext}%` : ""}</div>
                <div style={{ flex: 1, background: YELLOW, color: BLACK, display: "flex", alignItems: "center", justifyContent: "flex-end", paddingRight: 8, whiteSpace: "nowrap" }}>{n ? `${dom}%` : ""}</div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", ...MANROPE(600), fontSize: 11.5, color: "#999", marginTop: 4 }}><span>{m.ext}</span><span>{m.dom}</span></div>
              <div style={{ ...PETIT, margin: "14px 0 6px" }}>Meilleur marqueur le plus choisi</div>
              {marq.map(([nom, c]) => (
                <div key={nom} style={{ display: "flex", justifyContent: "space-between", ...MANROPE(600), fontSize: 13, padding: "3px 0" }}><span>{nom}</span><span style={{ color: "#aaa" }}>{c}</span></div>
              ))}
              {!marq.length && <div style={{ ...MANROPE(600), fontSize: 13, color: "#777" }}>Pas encore de prono.</div>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
