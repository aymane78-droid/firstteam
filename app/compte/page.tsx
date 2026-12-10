import type { Metadata } from "next";
import { compteConnecte, participations } from "@/lib/compte";
import { redisBranche } from "@/lib/redis";
import { emailBranche } from "@/lib/email";
import { COMPTE_PUBLIC } from "@/app/lib/flags";
import CompteClient from "./CompteClient";

export const metadata: Metadata = {
  title: "Mon compte — First Team",
  description: "Ton espace First Team : profil, participations aux jeux et classements.",
  robots: COMPTE_PUBLIC ? undefined : { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function ComptePage({ searchParams }: { searchParams: Promise<{ retour?: string }> }) {
  const { retour } = await searchParams;
  const compte = await compteConnecte();
  const jeux = compte ? await participations(compte).catch(() => []) : [];
  // On ne renvoie que vers une page du site après connexion (jamais vers un autre site).
  const retourSur = retour && retour.startsWith("/") && !retour.startsWith("//") ? retour : null;
  return (
    <CompteClient
      compte={compte ? { email: compte.email, prenom: compte.prenom, pseudo: compte.pseudo, news: compte.news, complet: compte.complet, cree: compte.cree } : null}
      jeux={jeux}
      disponible={redisBranche() && emailBranche()}
      retour={retourSur}
    />
  );
}
