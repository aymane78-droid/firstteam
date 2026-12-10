import { NextResponse } from "next/server";
import { compteConnecte, supprimerCompte, fermerSession } from "@/lib/compte";

export const dynamic = "force-dynamic";

// Suppression définitive du compte et de ses données (droit à l'effacement, RGPD).
export async function POST(req: Request) {
  const c = await compteConnecte();
  if (!c) return NextResponse.json({ ok: false, message: "Ta session a expiré, reconnecte-toi." }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (b.confirmation !== "SUPPRIMER") return NextResponse.json({ ok: false, message: "Tape SUPPRIMER pour confirmer." }, { status: 400 });
  await supprimerCompte(c);
  await fermerSession();
  return NextResponse.json({ ok: true });
}
