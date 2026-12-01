import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FINALISTES } from "../finalistes";
import { lireResultats, voteBranche } from "@/lib/tatum5-vote";
import { isPrivateKey } from "@/lib/private-link";

export const metadata: Metadata = { title: "Résultats du vote Tatum 5 — First Team", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const PINK = "#D6338A";

// Page privée de l'équipe : classement du vote communautaire, en direct.
export default async function ResultatsPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const { k } = await searchParams;
  if (!isPrivateKey("tatum5-resultats", k)) notFound();

  const branche = voteBranche();
  const { comptes, votes } = branche ? await lireResultats() : { comptes: {} as Record<string, number>, votes: [] };
  const total = votes.length;
  const lignes = FINALISTES.map((f) => ({ ...f, n: comptes[f.id] ?? 0 })).sort((a, b) => b.n - a.n);
  const max = Math.max(1, ...lignes.map((l) => l.n));

  return (
    <main style={{ background: "#0A0A0A", color: "#fff", minHeight: "100vh", padding: "110px 24px 80px" }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: PINK }}>· Équipe uniquement</span>
        <h1 style={{ ...ANTON, fontSize: "clamp(36px, 6vw, 60px)", textTransform: "uppercase", lineHeight: 0.95, margin: "10px 0 8px" }}>Vote Tatum 5</h1>
        <p style={{ ...MANROPE(600), color: "rgba(255,255,255,0.65)", marginBottom: 28 }}>
          {branche ? `${total} vote${total > 1 ? "s" : ""} au total · rechargez la page pour actualiser` : "La base de vote n'est pas encore branchée sur Vercel."}
        </p>
        <div style={{ display: "grid", gap: 10 }}>
          {lignes.map((l, i) => (
            <div key={l.id} style={{ display: "grid", gridTemplateColumns: "44px 1fr 90px", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.05)", borderRadius: 8, padding: "14px 16px" }}>
              <span style={{ ...ANTON, fontSize: 26, color: i < 3 ? PINK : "rgba(255,255,255,0.5)" }}>{i + 1}</span>
              <div>
                <div style={{ ...MANROPE(800), fontSize: 15 }}>N°{l.id} · {l.nom} <span style={{ color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>par {l.createur}</span></div>
                <div style={{ height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 3, marginTop: 8 }}>
                  <div style={{ width: `${(l.n / max) * 100}%`, height: "100%", background: PINK, borderRadius: 3 }} />
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ ...ANTON, fontSize: 24 }}>{l.n}</div>
                <div style={{ ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.5)" }}>{total ? Math.round((l.n / total) * 100) : 0} %</div>
              </div>
            </div>
          ))}
        </div>
        {branche && (
          <a href={`/api/tatum5/resultats?k=${k}&format=csv`} className="pill-btn" style={{ background: PINK, color: "#fff", marginTop: 28, display: "inline-flex" }}>
            Télécharger les votes (CSV, avec emails) ↓
          </a>
        )}
      </div>
    </main>
  );
}
