import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isPrivateKey } from "@/lib/private-link";
import { compteConnecte } from "@/lib/compte";
import { pronosDe, statsCommu, nbJoueurs } from "@/lib/big-ticket-store";
import { BT_PUBLIC, MATCHS } from "@/app/lib/big-ticket";
import BigTicketClient from "./BigTicketClient";

export const metadata: Metadata = {
  title: "Big Ticket · Christmas Edition — First Team",
  description: "Tes pronos pour les 5 matchs NBA de Noël : vainqueurs et meilleurs marqueurs. Le meilleur score gagne le t-shirt et la casquette First Team.",
  robots: BT_PUBLIC ? undefined : { index: false, follow: false },
};

// Jeu Big Ticket. Tant que BT_PUBLIC = false : accessible seulement avec /big-ticket?k=<clé>.
export default async function BigTicketPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  await connection();
  const { k } = await searchParams;
  if (!BT_PUBLIC && !isPrivateKey("big-ticket-jeu", k)) notFound();
  const compte = await compteConnecte().catch(() => null);
  const vide = Object.fromEntries(MATCHS.map((m) => [m.id, { ext: 0, dom: 0 }]));
  const [pronos, stats, joueurs] = await Promise.all([
    compte ? pronosDe(compte.id).catch(() => null) : null,
    statsCommu().catch(() => vide),
    nbJoueurs().catch(() => 0),
  ]);
  return (
    <BigTicketClient
      cle={BT_PUBLIC ? null : k!}
      compte={compte ? { prenom: compte.prenom, pseudo: compte.pseudo, complet: compte.complet } : null}
      initial={pronos}
      stats={stats}
      joueurs={joueurs}
    />
  );
}
