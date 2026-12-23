import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isPrivateKey } from "@/lib/private-link";
import { compteConnecte } from "@/lib/compte";
import { pronosDe, statsCommu, nbJoueurs, lireResultats, lireClassement, participants } from "@/lib/big-ticket-store";
import { btOuvert, BT_FERMETURE, BT_RESULTATS, MATCHS, resultatsComplets, score } from "@/app/lib/big-ticket";
import BigTicketClient, { type Phase, type VueResultats } from "./BigTicketClient";

export async function generateMetadata(): Promise<Metadata> {
  const now = Date.now();
  const fini = now >= +BT_FERMETURE;
  return {
    title: fini ? "Big Ticket · Christmas Edition : les résultats — First Team" : "Big Ticket · Christmas Edition — First Team",
    description: fini
      ? "Fin du Big Ticket · Christmas Edition : le grand gagnant, ses pronos et le classement complet."
      : "Tes pronos pour les 5 matchs NBA de Noël : vainqueurs et meilleurs marqueurs. Le meilleur score gagne le sweat First Team.",
    robots: btOuvert(now) ? undefined : { index: false, follow: false },
  };
}

// Jeu Big Ticket. Avant l'ouverture (BT_OUVERTURE) : accessible seulement avec /big-ticket?k=<clé>.
// 3 temps : jeu (jusqu'au 25/12 18h) → attente des résultats (pronos fermés) → résultats (26/12 8h, si saisis dans l'admin).
// Aperçu avec la clé : &phase=jeu|attente|resultats.
export default async function BigTicketPage({ searchParams }: { searchParams: Promise<{ k?: string; phase?: string }> }) {
  await connection();
  const { k, phase: forcee } = await searchParams;
  const now = Date.now();
  const ouvert = btOuvert(now);
  const cleOk = isPrivateKey("big-ticket-jeu", k);
  if (!ouvert && !cleOk) notFound();

  const compte = await compteConnecte().catch(() => null);
  const vide = Object.fromEntries(MATCHS.map((m) => [m.id, { ext: 0, dom: 0 }]));
  const [pronos, stats, joueurs, resultats] = await Promise.all([
    compte ? pronosDe(compte.id).catch(() => null) : null,
    statsCommu().catch(() => vide),
    nbJoueurs().catch(() => 0),
    lireResultats().catch(() => null),
  ]);

  let phase: Phase = now < +BT_FERMETURE ? "jeu" : now >= +BT_RESULTATS && resultatsComplets(resultats) ? "resultats" : "attente";
  if (cleOk && (forcee === "jeu" || forcee === "attente" || forcee === "resultats")) phase = forcee;
  if (phase === "resultats" && !resultatsComplets(resultats)) phase = "attente";

  let vue: VueResultats | null = null;
  if (phase === "resultats" && resultatsComplets(resultats)) {
    const classement = await lireClassement().catch(() => []);
    const premier = classement[0];
    const liste = premier ? await participants().catch(() => []) : [];
    const gagnant = premier ? liste.find((x) => x.id === premier.id) : undefined;
    const moi = compte ? classement.find((l) => l.id === compte.id) : undefined;
    vue = {
      resultats,
      total: classement.length,
      classement: classement.map((l) => ({ rang: l.rang, pseudo: l.pseudo, pts: l.pts, moi: !!compte && l.id === compte.id })),
      gagnant: gagnant && premier ? { pseudo: premier.pseudo, pts: premier.pts, pronos: gagnant.pronos, score: score(gagnant.pronos, resultats) } : null,
      moi: compte && pronos ? { pseudo: compte.pseudo, rang: moi?.rang ?? null, pronos, score: score(pronos, resultats) } : null,
    };
  }

  return (
    <BigTicketClient
      cle={ouvert ? null : k!}
      phase={phase}
      compte={compte ? { prenom: compte.prenom, pseudo: compte.pseudo, complet: compte.complet } : null}
      initial={pronos}
      stats={stats}
      joueurs={joueurs}
      vue={vue}
    />
  );
}
