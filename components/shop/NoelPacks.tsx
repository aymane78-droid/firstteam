"use client";
// Encadré « Nos packs de Noël » de la page Shop (entre « Le Vestiaire First Team » et la grille).
// Données et dates dans app/lib/noel.ts.
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { ShopifyProduct } from "@/lib/shopify-queries";
import { PACKS, NOEL_TITRE, NOEL_EVENT, NOEL_FIN, NOEL_TICKET, NOEL_PHOTO, noelActif, valeurPack, type Pack, type ElementPack } from "@/app/lib/noel";

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });
const RED = "#FE0000";
const BLACK = "#0A0A0A";
const TAILLES_TEE = ["XS", "S", "M", "L", "XL", "2XL"];

function Tuile({ e }: { e: ElementPack }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ aspectRatio: "1 / 1", background: "#fff", borderRadius: 6, border: "1px solid #ECECEC", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {e.img ? (
          <img src={e.img} alt={e.label} loading="lazy" style={{ width: "100%", height: "100%", objectFit: e.cover ? "cover" : "contain", display: "block" }} />
        ) : (
          <span style={{ ...MANROPE(700), fontSize: 10, letterSpacing: 1, textTransform: "uppercase", color: "rgba(0,0,0,0.3)", textAlign: "center", padding: 6 }}>Photo<br />à venir</span>
        )}
      </div>
      <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", textAlign: "center", marginTop: 8, color: "rgba(0,0,0,0.6)" }}>{e.label}</div>
    </div>
  );
}

function CartePack({ pack, produit }: { pack: Pack; produit?: ShopifyProduct }) {
  const { addToCart, loading } = useCart();
  const variantes = produit?.variants.nodes ?? [];
  const avecTailles = variantes.length > 1;
  const [variantId, setVariantId] = useState<string | null>(variantes.length === 1 ? variantes[0].id : null);
  const [ajoute, setAjoute] = useState(false);
  const dispo = !!produit?.availableForSale;
  const prix = produit ? Math.round(parseFloat(produit.priceRange.minVariantPrice.amount)) : pack.prix;
  const valeur = valeurPack(pack);
  // Pack avec tee mais sans variantes de taille dans Shopify : la taille est choisie ici et ajoutée à la ligne du panier
  // (« Taille du tee : M »), visible dans la commande Shopify.
  const tailleSurLigne = pack.elements.some((e) => e.label === "Tee") && !avecTailles;
  const [taille, setTaille] = useState<string | null>(null);
  const pret = !!variantId && (!tailleSurLigne || !!taille);

  async function ajouter() {
    if (!variantId || (tailleSurLigne && !taille)) return;
    await addToCart(variantId, 1, tailleSurLigne && taille ? [{ key: "Taille du tee", value: taille }] : undefined);
    setAjoute(true);
    setTimeout(() => setAjoute(false), 1500);
  }

  return (
    <div style={{ background: "#F4F2EE", color: BLACK, borderRadius: 12, padding: "20px 20px 22px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
        {pack.elements.map((e, i) => (
          <div key={e.label} style={{ display: "contents" }}>
            {i > 0 && <span style={{ ...ANTON, fontSize: 22, color: RED, alignSelf: "center", marginTop: -22 }}>+</span>}
            <Tuile e={e} />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, margin: "18px 0 6px" }}>
        <h3 style={{ ...ANTON, fontSize: 24, lineHeight: 1, textTransform: "uppercase" }}>{pack.nom}</h3>
        <div style={{ textAlign: "right", whiteSpace: "nowrap" }}>
          {valeur > prix && <div style={{ ...MANROPE(700), fontSize: 14, color: "rgba(0,0,0,0.45)", textDecoration: "line-through", marginBottom: 2 }}>{valeur} €</div>}
          <span style={{ ...ANTON, fontSize: 40, lineHeight: 0.9, color: RED }}>{prix} €</span>
        </div>
      </div>
      {valeur > prix && (
        <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1, textTransform: "uppercase", alignSelf: "flex-start", background: BLACK, color: "#fff", padding: "5px 10px", borderRadius: 999 }}>
          Tu économises {valeur - prix} €
        </span>
      )}
      <ul style={{ listStyle: "none", padding: 0, margin: "14px 0 16px", borderTop: "1px solid rgba(0,0,0,0.1)" }}>
        {pack.elements.map((e) => (
          <li key={e.label} style={{ display: "flex", gap: 10, alignItems: "baseline", padding: "8px 0", borderBottom: "1px solid rgba(0,0,0,0.1)" }}>
            <span style={{ ...MANROPE(800), color: RED, fontSize: 12 }}>✓</span>
            <span style={{ ...MANROPE(600), fontSize: 13, lineHeight: 1.4, flex: 1 }}>{e.detail}</span>
            <span style={{ ...MANROPE(700), fontSize: 12, color: "rgba(0,0,0,0.45)", whiteSpace: "nowrap" }}>{e.valeur} €</span>
          </li>
        ))}
        <li style={{ display: "flex", justifyContent: "space-between", padding: "8px 0 0", ...MANROPE(800), fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: "rgba(0,0,0,0.55)" }}>
          <span>Valeur à l&apos;unité</span><span>{valeur} €</span>
        </li>
      </ul>

      {dispo && tailleSurLigne && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6, color: "rgba(0,0,0,0.55)" }}>Taille du tee</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {TAILLES_TEE.map((t) => {
              const actif = t === taille;
              return (
                <button key={t} type="button" onClick={() => setTaille(t)}
                  style={{ ...MANROPE(800), fontSize: 13, minWidth: 42, padding: "8px 10px", borderRadius: 6, cursor: "pointer",
                    border: `1.5px solid ${actif ? BLACK : "rgba(0,0,0,0.18)"}`, background: actif ? BLACK : "#fff", color: actif ? "#fff" : BLACK }}>
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {dispo && avecTailles && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 6, color: "rgba(0,0,0,0.55)" }}>Taille du tee</div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {variantes.map((v) => {
              const t = v.selectedOptions.find((o) => o.name === "Taille" || o.name === "Size")?.value ?? v.title;
              const actif = v.id === variantId;
              return (
                <button key={v.id} type="button" disabled={!v.availableForSale} onClick={() => setVariantId(v.id)}
                  style={{ ...MANROPE(800), fontSize: 13, minWidth: 42, padding: "8px 10px", borderRadius: 6, cursor: v.availableForSale ? "pointer" : "not-allowed",
                    border: `1.5px solid ${actif ? BLACK : "rgba(0,0,0,0.18)"}`, background: actif ? BLACK : "#fff", color: actif ? "#fff" : BLACK,
                    opacity: v.availableForSale ? 1 : 0.35, textDecoration: v.availableForSale ? "none" : "line-through" }}>
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ flex: 1 }} />
      {dispo ? (
        <button type="button" onClick={ajouter} disabled={!pret || loading} className="pill-btn pill-btn-red"
          style={{ justifyContent: "center", padding: "14px 18px", fontSize: 14, border: "none", width: "100%", opacity: !pret || loading ? 0.5 : 1, cursor: !pret || loading ? "not-allowed" : "pointer" }}>
          {ajoute ? "Ajouté ✓" : !pret ? "Choisis ta taille" : "Ajouter au panier"}
        </button>
      ) : (
        <div className="pill-btn" style={{ justifyContent: "center", padding: "14px 18px", fontSize: 14, background: "rgba(0,0,0,0.08)", color: "rgba(0,0,0,0.45)", cursor: "default" }}>
          Bientôt disponible
        </div>
      )}
    </div>
  );
}

export default function NoelPacks({ produits, apercu = false }: { produits: ShopifyProduct[]; apercu?: boolean }) {
  // Masqué au premier rendu (rien dans la page avant l'ouverture), puis affiché si l'offre est ouverte.
  // Si la page est ouverte juste avant 18h, l'encadré apparaît tout seul à l'heure pile.
  const [actif, setActif] = useState(apercu);
  useEffect(() => {
    if (apercu) { setActif(true); return; }
    const verifier = () => setActif(noelActif(Date.now()));
    verifier();
    const t = setInterval(verifier, 30_000);
    return () => clearInterval(t);
  }, [apercu]);
  if (!actif) return null;

  const fin = NOEL_FIN.getTime() - 86_400_000; // dernier jour inclus
  const finTexte = new Date(fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

  return (
    <section id="packs-noel" style={{ background: "#fff", color: BLACK, scrollMarginTop: 80 }}>
      <div style={{ display: "flex", height: 5 }}>
        <div style={{ flex: 1, background: RED }} /><div style={{ flex: 1, background: "#FED000" }} /><div style={{ flex: 1, background: "#002EFE" }} />
      </div>
      <div className="noel-grid" style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "0.9fr 1.6fr", gap: 40, alignItems: "stretch",
        padding: "64px 24px 72px" }}>
        <div style={{ display: "flex", flexDirection: "column", padding: "6px 4px" }}>
          <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: RED }}>· Offre de Noël</span>
          <h2 style={{ ...ANTON, fontSize: "clamp(40px, 5vw, 68px)", lineHeight: 0.92, textTransform: "uppercase", margin: "12px 0 6px" }}>{NOEL_TITRE}</h2>
          <div style={{ position: "relative", maxWidth: 420, margin: "22px 0 6px" }}>
            <img src={NOEL_PHOTO} alt="L'équipe First Team sur scène lors de la première soirée des 10 ans" loading="lazy"
              style={{ display: "block", width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 8, boxShadow: "0 18px 40px rgba(0,0,0,0.3)" }} />
            <img src={NOEL_TICKET} alt="Ticket de la soirée des 10 ans de First Team, le 26 mars à 21h au République" loading="lazy" className="noel-ticket"
              style={{ display: "block", width: "92%", height: "auto", margin: "-14% 0 0 4%", position: "relative", transform: "rotate(-3deg)", filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.45))" }} />
          </div>
          <div style={{ flex: 1, minHeight: 18 }} />
          <span style={{ ...MANROPE(800), fontSize: 12, letterSpacing: 1.5, textTransform: "uppercase", background: RED, color: "#fff", alignSelf: "flex-start", padding: "8px 14px", borderRadius: 999 }}>
            Jusqu&apos;au {finTexte}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div className="noel-texte" style={{ padding: "6px 4px 0" }}>
            <p style={{ ...MANROPE(600), fontSize: 16, lineHeight: 1.6, maxWidth: 640 }}>{NOEL_EVENT}</p>
            <p style={{ ...MANROPE(500), fontSize: 14, lineHeight: 1.6, color: "rgba(0,0,0,0.65)", marginTop: 6, maxWidth: 640 }}>
              Ta place pour la soirée et ta pièce de la capsule 10 ans, réunies dans un pack à glisser sous le sapin.
            </p>
            <p style={{ ...MANROPE(600), fontSize: 13, lineHeight: 1.55, marginTop: 10, maxWidth: 640, background: "#F4F2EE", borderLeft: `3px solid ${RED}`, borderRadius: 6, padding: "9px 12px", display: "inline-block" }}>
              Pas de billet papier : tu es ajouté à la liste des invités, et ton email de confirmation de commande est ta preuve à l&apos;entrée.
            </p>
          </div>
          <div className="noel-packs" style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {PACKS.map((p) => (
              <CartePack key={p.handle} pack={p} produit={produits.find((x) => x.handle === p.handle)} />
            ))}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", height: 5 }}>
        <div style={{ flex: 1, background: "#002EFE" }} /><div style={{ flex: 1, background: "#FED000" }} /><div style={{ flex: 1, background: RED }} />
      </div>
      <style>{`
        @media (max-width: 900px) { .noel-grid { grid-template-columns: 1fr !important; padding: 44px 20px 48px !important; gap: 24px !important; } }
        @media (max-width: 600px) { .noel-packs { grid-template-columns: 1fr !important; } .noel-grid { padding: 36px 14px 40px !important; } }
      `}</style>
    </section>
  );
}
