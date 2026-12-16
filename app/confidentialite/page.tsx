import type { Metadata } from "next";
import { COMPTE_PUBLIC } from "@/app/lib/flags";

export const metadata: Metadata = {
  title: "Données personnelles — First Team",
  description: "Comment First Team utilise et protège tes données personnelles.",
  robots: COMPTE_PUBLIC ? undefined : { index: false, follow: false },
};

const ANTON: React.CSSProperties = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number): React.CSSProperties => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });

// Texte à faire relire avant l'ouverture publique des comptes (raison sociale de l'éditeur, durées de conservation).
const SECTIONS: { titre: string; texte: string[] }[] = [
  { titre: "Qui est responsable de tes données ?", texte: ["First Team, éditeur du site firstteam-group.com. Pour toute question : contact@first-team.fr."] },
  { titre: "Ce que l'on collecte", texte: [
    "Si tu crées un compte : ton email, ton mot de passe (enregistré sous forme chiffrée, illisible même pour nous), ton prénom, ton pseudo, ton choix de recevoir ou non nos news, et tes participations aux jeux (pronos, réponses, points, classements).",
    "Si tu commandes sur le Shop : les informations nécessaires à la commande, traitées par notre boutique Shopify. Si tu es connecté, tes commandes passées avec le même email s'affichent dans « Mes commandes » (lues chez Shopify, pas recopiées).",
    "Sur tout le site : des statistiques de visite anonymes (pages vues, pays, type d'appareil), mesurées sans cookie publicitaire.",
  ] },
  { titre: "Pourquoi", texte: [
    "Gérer ton compte et tes participations aux jeux, afficher les classements (seul ton pseudo est public), et te contacter si tu gagnes un lot.",
    "T'envoyer les news First Team, uniquement si tu as coché la case prévue. Tu peux décocher à tout moment dans « Mon compte ».",
  ] },
  { titre: "Combien de temps", texte: ["Tant que ton compte existe. Quand tu le supprimes, ton profil et tes participations sont effacés définitivement."] },
  { titre: "Qui y a accès", texte: [
    "L'équipe First Team uniquement. Nos prestataires techniques hébergent les données pour notre compte : Vercel (site), Upstash (base des comptes), Resend (envoi des codes de connexion), Shopify (boutique). Tes données ne sont jamais vendues.",
  ] },
  { titre: "Cookies", texte: ["Un seul cookie, nécessaire à la connexion à ton compte (ft_compte, valable 60 jours). Aucun cookie publicitaire."] },
  { titre: "Tes droits", texte: [
    "Tu peux consulter et corriger tes infos dans « Mon compte », et supprimer ton compte en un clic. Pour toute autre demande (accès, opposition, portabilité) : contact@first-team.fr. Tu peux aussi saisir la CNIL (cnil.fr).",
  ] },
];

export default function ConfidentialitePage() {
  return (
    <main style={{ background: "#fff", color: "#0A0A0A", padding: "130px 24px 100px" }}>
      <div style={{ maxWidth: 760, margin: "0 auto" }}>
        <span style={{ ...MANROPE(800), fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#FE0000" }}>· Données personnelles</span>
        <h1 style={{ ...ANTON, fontSize: "clamp(40px, 6vw, 64px)", lineHeight: 0.95, textTransform: "uppercase", margin: "12px 0 32px" }}>Tes données, simplement</h1>
        {SECTIONS.map((s) => (
          <section key={s.titre} style={{ marginBottom: 26 }}>
            <h2 style={{ ...MANROPE(800), fontSize: 15, textTransform: "uppercase", letterSpacing: 0.5, color: "#A80000", marginBottom: 8 }}>{s.titre}</h2>
            {s.texte.map((t, i) => <p key={i} style={{ ...MANROPE(500), fontSize: 15, lineHeight: 1.7, color: "rgba(0,0,0,0.75)", marginBottom: 8 }}>{t}</p>)}
          </section>
        ))}
      </div>
    </main>
  );
}
