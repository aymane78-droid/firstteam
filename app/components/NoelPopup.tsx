// Contenu de la pop-up « Offre de Noël » (packs place pour les 10 ans + pièce de la capsule).
// Affichée par la rotation des pop-ups (PopupTournante) pendant la période de l'offre (app/lib/noel.ts).
import Link from "next/link";
import { PACKS, NOEL_EVENT, NOEL_TICKET, NOEL_PHOTO, valeurPack } from "../lib/noel";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";

export default function NoelContenu({ fermer }: { fermer: () => void }) {
  return (
    <>
      <img src={NOEL_PHOTO} alt="L'équipe First Team sur scène lors de la première soirée des 10 ans"
        style={{ display: "block", width: "100%", height: "clamp(130px, 22vh, 190px)", objectFit: "cover", objectPosition: "50% 25%" }} />
      <div style={{ padding: "26px 30px 28px" }}>
        <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: RED }}>· Offre de Noël</span>
        <h2 id="ft-popup-titre" style={{ ...ANTON, fontSize: "clamp(30px, 7vw, 42px)", lineHeight: 0.95, textTransform: "uppercase", margin: "10px 40px 14px 0" }}>
          Ta place pour les <span style={{ color: "#FED000" }}>10 ans de First Team</span> + ta pièce de la capsule
        </h2>
        <img src={NOEL_TICKET} alt="Ticket de la soirée des 10 ans de First Team, le 26 mars à 21h au République"
          style={{ display: "block", width: "88%", height: "auto", margin: "2px auto 16px", transform: "rotate(-2deg)", filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.6))" }} />
        <p style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.6, color: "rgba(255,255,255,0.75)", marginBottom: 20 }}>{NOEL_EVENT}</p>

        <div style={{ display: "grid", gap: 10, marginBottom: 22 }}>
          {PACKS.map((p) => (
            <div key={p.handle} style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                {p.elements.map((e) => (
                  <span key={e.label} style={{ width: e.img ? 40 : 54, height: 40, borderRadius: 4, background: "#fff", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {e.img ? <img src={e.img} alt="" style={{ width: "100%", height: "100%", objectFit: e.cover ? "cover" : "contain" }} />
                      : <span style={{ ...MANROPE(800), fontSize: 7.5, letterSpacing: 0, textTransform: "uppercase", color: "rgba(0,0,0,0.45)" }}>{e.label}</span>}
                  </span>
                ))}
              </div>
              <span style={{ ...ANTON, fontSize: 19, lineHeight: 1.05, textTransform: "uppercase", flex: 1 }}>{p.nom}</span>
              <span style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                <span style={{ display: "block", ...MANROPE(700), fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "line-through" }}>{valeurPack(p)} €</span>
                <span style={{ ...ANTON, fontSize: 30, lineHeight: 1, color: RED }}>{p.prix} €</span>
              </span>
            </div>
          ))}
        </div>

        <Link href="/shop#packs-noel" onClick={fermer} className="pill-btn pill-btn-red" style={{ justifyContent: "center", width: "100%", padding: "15px 20px", fontSize: 15 }}>
          Je prends mon pack →
        </Link>
      </div>
    </>
  );
}
