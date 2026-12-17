import { NextResponse } from "next/server";
import { compteConnecte } from "@/lib/compte";
import { isPrivateKey } from "@/lib/private-link";
import { enregistrerPronos, statsCommu } from "@/lib/big-ticket-store";
import { BT_FERMETURE, btOuvert, nettoyer } from "@/app/lib/big-ticket";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

// Enregistre le Big Ticket du compte connecté (modifiable jusqu'au premier coup d'envoi).
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (!btOuvert(Date.now()) && !isPrivateKey("big-ticket-jeu", typeof b.k === "string" ? b.k : undefined)) return err(404, "Introuvable.");
  if (Date.now() >= +BT_FERMETURE) return err(403, "Les pronos sont fermés depuis le premier coup d'envoi.");
  const c = await compteConnecte();
  if (!c) return err(401, "Connecte-toi pour enregistrer ton Big Ticket.");
  if (!c.complet) return err(403, "Termine ton profil (prénom et pseudo) avant de jouer.");
  const pronos = nettoyer(b.pronos);
  if (!Object.keys(pronos).length) return err(400, "Fais au moins un prono avant d'enregistrer.");
  try {
    await enregistrerPronos(c.id, pronos);
    return NextResponse.json({ ok: true, stats: await statsCommu() });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
