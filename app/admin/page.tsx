import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { isPrivateKey, privateKey } from "@/lib/private-link";
import { listerComptes } from "@/lib/compte";
import { redisBranche } from "@/lib/redis";
import { emailBranche, cleEmailsDuJour, LIMITE_EMAILS_JOUR } from "@/lib/email";
import { redis } from "@/lib/redis";
import { testCommandes } from "@/lib/shopify-admin";
import { nbJoueurs, participants, lireResultats } from "@/lib/big-ticket-store";
import AdminBigTicket from "./AdminBigTicket";
import AdminClient from "./AdminClient";

export const metadata: Metadata = { title: "Admin — First Team", robots: { index: false, follow: false } };

// Page privée de gestion des comptes : /admin?k=<clé>. Sans la bonne clé : page introuvable.
export default async function AdminPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  await connection();
  const { k } = await searchParams;
  if (!isPrivateKey("admin", k)) notFound();
  const [comptes, shop, bt, mails, joueursBT, resultatsBT] = await Promise.all([
    listerComptes().catch(() => null), testCommandes(), nbJoueurs().catch(() => 0),
    redis([["GET", cleEmailsDuJour()]]).then(([n]) => Number(n ?? 0)).catch(() => 0),
    participants().catch(() => []), lireResultats().catch(() => null),
  ]);
  return (
    <AdminClient
      cle={k!}
      bigTicket={<AdminBigTicket cle={k!} cleJeu={privateKey("big-ticket-jeu")} joueurs={joueursBT} resultats0={resultatsBT} />}
      comptes={comptes ?? []}
      etat={{
        base: comptes !== null && redisBranche(),
        email: emailBranche(),
        shop,
        bigTicket: bt,
        emails: { jour: mails, limite: LIMITE_EMAILS_JOUR },
      }}
    />
  );
}
