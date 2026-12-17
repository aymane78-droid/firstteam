import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isPrivateKey } from "@/lib/private-link";
import { compteConnecte } from "@/lib/compte";
import { pronosDe, statsCommu, nbJoueurs } from "@/lib/big-ticket-store";
import { btOuvert, MATCHS } from "@/app/lib/big-ticket";
import BigTicketClient from "./BigTicketClient";

export async function generateMetadata(): Promise<Metadata> {
  return {
  title: "Big Ticket · Christmas Edition — First Team",
  description: "Tes pronos pour les 5 matchs NBA de Noël : vainqueurs et meilleurs marqueurs. Le meilleur score gagne le sweat First Team.",
  robots: btOuvert(Date.now()) ? undefined : { index: false, follow: false },
  };
}

// Jeu Big Ticket. Avant l'ouverture (BT_OUVERTURE) : accessible seulement avec /big-ticket?k=<clé>.
export default async function BigTicketPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  await connection();
  const { k } = await searchParams;
  const ouvert = btOuvert(Date.now());
  if (!ouvert && !isPrivateKey("big-ticket-jeu", k)) notFound();
  const compte = await compteConnecte().catch(() => null);
  const vide = Object.fromEntries(MATCHS.map((m) => [m.id, { ext: 0, dom: 0 }]));
  const [pronos, stats, joueurs] = await Promise.all([
    compte ? pronosDe(compte.id).catch(() => null) : null,
    statsCommu().catch(() => vide),
    nbJoueurs().catch(() => 0),
  ]);
  return (
    <BigTicketClient
      cle={ouvert ? null : k!}
      compte={compte ? { prenom: compte.prenom, pseudo: compte.pseudo, complet: compte.complet } : null}
      initial={pronos}
      stats={stats}
      joueurs={joueurs}
    />
  );
}
