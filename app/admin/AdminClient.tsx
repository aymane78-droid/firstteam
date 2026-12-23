"use client";
// Admin First Team : comptes (stats, liste, recherche, export CSV, suppression) et état des branchements.
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const YELLOW = "#FED000";
const BLACK = "#0A0A0A";
const EYEBROW: React.CSSProperties = { ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: RED };

type Ligne = { id: string; email: string; prenom: string; pseudo: string; news: boolean; cree: string; vu: string; complet: boolean; jeux: number };
type Etat = { base: boolean; email: boolean; shop: { ok: boolean; info: string }; bigTicket: number; emails: { jour: number; limite: number } };

const jour = (iso: string) => (iso ? iso.slice(0, 10) : "");
const dateFr = (iso: string) => (iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—");

function csv(lignes: Ligne[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const tete = ["email", "prenom", "pseudo", "news", "profil_complet", "inscrit_le", "derniere_connexion", "participations"];
  const corps = lignes.map((l) => [l.email, l.prenom, l.pseudo, l.news ? "oui" : "non", l.complet ? "oui" : "non", jour(l.cree), jour(l.vu), String(l.jeux)].map(esc).join(";"));
  return "﻿" + [tete.join(";"), ...corps].join("\r\n");
}

function telecharger(nom: string, contenu: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = nom; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Stat({ n, label, couleur = "#fff" }: { n: number | string; label: string; couleur?: string }) {
  return (
    <div style={{ background: "#121212", border: "1px solid #222", borderRadius: 12, padding: "18px 20px" }}>
      <div style={{ ...ANTON, fontSize: 44, lineHeight: 1, color: couleur }}>{n}</div>
      <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginTop: 8 }}>{label}</div>
    </div>
  );
}

function Voyant({ ok, titre, info }: { ok: boolean; titre: string; info: string }) {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, marginTop: 5, flexShrink: 0, background: ok ? "#3DDC84" : "#FF5A5A" }} />
      <div>
        <div style={{ ...MANROPE(800), fontSize: 13 }}>{titre}</div>
        <div style={{ ...MANROPE(500), fontSize: 12, color: "rgba(255,255,255,0.55)" }}>{info}</div>
      </div>
    </div>
  );
}

export default function AdminClient({ cle, comptes, etat, bigTicket }: { cle: string; comptes: Ligne[]; etat: Etat; bigTicket?: React.ReactNode }) {
  const router = useRouter();
  const [liste, setListe] = useState(comptes);
  const [q, setQ] = useState("");
  const [filtre, setFiltre] = useState<"tous" | "news" | "incomplet">("tous");
  const [aSuppr, setASuppr] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  const stats = useMemo(() => {
    const now = Date.now();
    const j7 = liste.filter((l) => now - +new Date(l.cree) < 7 * 86_400_000).length;
    const actifs = liste.filter((l) => now - +new Date(l.vu) < 30 * 86_400_000).length;
    const parJour: { d: string; n: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now - i * 86_400_000).toISOString().slice(0, 10);
      parJour.push({ d, n: liste.filter((l) => jour(l.cree) === d).length });
    }
    return { total: liste.length, complets: liste.filter((l) => l.complet).length, news: liste.filter((l) => l.news).length, j7, actifs, parJour };
  }, [liste]);

  const visibles = useMemo(() => {
    const s = q.trim().toLowerCase();
    return liste.filter((l) =>
      (filtre === "tous" || (filtre === "news" ? l.news : !l.complet)) &&
      (!s || l.email.includes(s) || l.prenom.toLowerCase().includes(s) || l.pseudo.toLowerCase().includes(s)));
  }, [liste, q, filtre]);

  const max = Math.max(1, ...stats.parJour.map((p) => p.n));

  async function supprimer(id: string) {
    setMsg("");
    const r = await fetch("/api/admin/supprimer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ k: cle, id }) });
    const d = await r.json().catch(() => ({}));
    if (!d.ok) { setMsg(d.message ?? "La suppression a échoué."); return; }
    setListe((l) => l.filter((x) => x.id !== id));
    setASuppr(null);
    setMsg("Compte supprimé.");
  }

  const aujourdhui = new Date().toISOString().slice(0, 10);
  const btn: React.CSSProperties = { ...MANROPE(800), fontSize: 13, padding: "10px 16px", borderRadius: 999, cursor: "pointer", border: "1.5px solid rgba(255,255,255,0.25)", background: "transparent", color: "#fff" };

  return (
    <main style={{ background: BLACK, color: "#fff", minHeight: "100vh", padding: "120px 20px 100px" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 26 }}>
          <div>
            <span style={EYEBROW}>· Espace privé · ne pas partager le lien</span>
            <h1 style={{ ...ANTON, fontSize: "clamp(40px, 7vw, 68px)", lineHeight: 0.92, textTransform: "uppercase", margin: "12px 0 0" }}>
              Admin <span style={{ color: YELLOW }}>First Team</span>
            </h1>
          </div>
          <button type="button" onClick={() => router.refresh()} style={btn}>↻ Actualiser</button>
        </div>

        {/* Stats */}
        <div className="adm-stats" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 12 }}>
          <Stat n={stats.total} label="Comptes" couleur={YELLOW} />
          <Stat n={stats.complets} label="Profils complets" />
          <Stat n={stats.news} label="OK pour les news" />
          <Stat n={stats.j7} label="Nouveaux (7 jours)" />
          <Stat n={stats.actifs} label="Actifs (30 jours)" />
        </div>

        <div className="adm-2col" style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, marginBottom: 28 }}>
          <div style={{ background: "#121212", border: "1px solid #222", borderRadius: 12, padding: "18px 20px" }}>
            <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginBottom: 14 }}>Inscriptions · 30 derniers jours</div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 110 }}>
              {stats.parJour.map((p) => (
                <div key={p.d} title={`${dateFr(p.d)} : ${p.n}`} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%" }}>
                  <div style={{ height: `${(p.n / max) * 100}%`, minHeight: p.n ? 4 : 1, background: p.d === aujourdhui ? YELLOW : p.n ? RED : "#2a2a2a", borderRadius: 2 }} />
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", ...MANROPE(600), fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 6 }}>
              <span>{dateFr(stats.parJour[0].d)}</span><span>Aujourd&apos;hui</span>
            </div>
          </div>
          <div style={{ background: "#121212", border: "1px solid #222", borderRadius: 12, padding: "18px 20px", display: "grid", gap: 12, alignContent: "start" }}>
            <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", color: "rgba(255,255,255,0.55)" }}>Branchements</div>
            <Voyant ok={etat.base} titre="Base de comptes (Upstash)" info={etat.base ? "OK" : "Non joignable"} />
            <Voyant ok={etat.email && etat.emails.jour < etat.emails.limite * 0.8} titre="Envoi des codes (Resend)"
              info={!etat.email ? "RESEND_API_KEY manquante" : `${etat.emails.jour} / ${etat.emails.limite} emails envoyés aujourd'hui${etat.emails.jour >= etat.emails.limite * 0.8 ? " · bientôt la limite : passer Resend en Pro" : ""}`} />
            <Voyant ok={etat.shop.ok} titre="Mes commandes (Shopify)" info={etat.shop.info} />
            <Voyant ok={etat.bigTicket > 0} titre="Big Ticket · Christmas Edition" info={`${etat.bigTicket} Big Ticket${etat.bigTicket > 1 ? "s" : ""} enregistré${etat.bigTicket > 1 ? "s" : ""}`} />
          </div>
        </div>

        {bigTicket}

        {/* Liste */}
        <h2 style={{ ...ANTON, fontSize: 40, lineHeight: 1, textTransform: "uppercase", margin: "0 0 14px" }}>Les comptes</h2>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: 14 }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un email, prénom, pseudo…"
            style={{ ...MANROPE(600), fontSize: 14, flex: "1 1 260px", padding: "11px 14px", borderRadius: 8, border: "1.5px solid rgba(255,255,255,0.18)", background: "#151515", color: "#fff", outline: "none" }} />
          {(["tous", "news", "incomplet"] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFiltre(f)}
              style={{ ...btn, background: filtre === f ? "#fff" : "transparent", color: filtre === f ? BLACK : "#fff", borderColor: filtre === f ? "#fff" : "rgba(255,255,255,0.25)" }}>
              {f === "tous" ? "Tous" : f === "news" ? "OK news" : "Profil incomplet"}
            </button>
          ))}
          <button type="button" onClick={() => telecharger(`first-team-comptes-${aujourdhui}.csv`, csv(visibles))} style={{ ...btn, background: RED, borderColor: RED }}>
            ⬇ Export CSV ({visibles.length})
          </button>
          <button type="button" onClick={() => telecharger(`first-team-news-${aujourdhui}.csv`, csv(liste.filter((l) => l.news)))} style={btn}>
            ⬇ Liste news ({stats.news})
          </button>
        </div>
        {msg && <p style={{ ...MANROPE(700), fontSize: 13, color: YELLOW, marginBottom: 10 }}>{msg}</p>}

        <div style={{ background: "#121212", border: "1px solid #222", borderRadius: 12, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 820 }}>
            <thead>
              <tr>
                {["Email", "Prénom", "Pseudo", "News", "Inscrit le", "Vu le", "Jeux", ""].map((h) => (
                  <th key={h} style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.2, textTransform: "uppercase", color: "rgba(255,255,255,0.5)", textAlign: "left", padding: "12px 14px", borderBottom: "1px solid #222" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visibles.map((l) => (
                <tr key={l.id} style={{ borderBottom: "1px solid #1d1d1d" }}>
                  <td style={td}>{l.email}</td>
                  <td style={td}>{l.prenom || <span style={{ color: "rgba(255,255,255,0.35)" }}>—</span>}</td>
                  <td style={td}>{l.pseudo ? `@${l.pseudo}` : <span style={{ ...MANROPE(700), fontSize: 11, color: "#FF8A8A" }}>profil à finir</span>}</td>
                  <td style={td}>{l.news ? <span style={{ color: "#3DDC84" }}>✓</span> : <span style={{ color: "rgba(255,255,255,0.3)" }}>—</span>}</td>
                  <td style={td}>{dateFr(l.cree)}</td>
                  <td style={td}>{dateFr(l.vu)}</td>
                  <td style={td}>{l.jeux}</td>
                  <td style={{ ...td, textAlign: "right", whiteSpace: "nowrap" }}>
                    {aSuppr === l.id ? (
                      <>
                        <button type="button" onClick={() => supprimer(l.id)} style={{ ...btn, padding: "6px 12px", fontSize: 12, background: "#B00000", borderColor: "#B00000" }}>Confirmer</button>{" "}
                        <button type="button" onClick={() => setASuppr(null)} style={{ ...btn, padding: "6px 12px", fontSize: 12 }}>Annuler</button>
                      </>
                    ) : (
                      <button type="button" onClick={() => setASuppr(l.id)} style={{ ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.45)", background: "none", border: "none", cursor: "pointer", textDecoration: "underline" }}>Supprimer</button>
                    )}
                  </td>
                </tr>
              ))}
              {!visibles.length && (
                <tr><td colSpan={8} style={{ ...td, textAlign: "center", padding: "36px 14px", color: "rgba(255,255,255,0.5)" }}>
                  {liste.length ? "Aucun compte ne correspond." : "Aucun compte pour l'instant."}
                </td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p style={{ ...MANROPE(500), fontSize: 12, color: "rgba(255,255,255,0.4)", marginTop: 12, lineHeight: 1.6 }}>
          Les emails sont des données personnelles : l&apos;export « news » ne contient que les personnes qui ont coché la case. La suppression est définitive (profil, pseudo et participations).
        </p>
      </div>
      <style>{`
        @media (max-width: 900px) { .adm-stats { grid-template-columns: repeat(2, 1fr) !important; } .adm-2col { grid-template-columns: 1fr !important; } }
      `}</style>
    </main>
  );
}

const td: React.CSSProperties = { ...MANROPE(600), fontSize: 13, padding: "11px 14px", verticalAlign: "middle" };
