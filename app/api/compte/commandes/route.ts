import { NextResponse } from "next/server";
import { compteConnecte } from "@/lib/compte";
import { commandesBranchees, commandesPour } from "@/lib/shopify-admin";

export const dynamic = "force-dynamic";

// « Mes commandes » : commandes du Shop passées avec l'email du compte connecté.
export async function GET() {
  const c = await compteConnecte();
  if (!c) return NextResponse.json({ ok: false, message: "Ta session a expiré, reconnecte-toi." }, { status: 401 });
  if (!commandesBranchees()) return NextResponse.json({ ok: true, branche: false, commandes: [] });
  try {
    return NextResponse.json({ ok: true, branche: true, commandes: await commandesPour(c.email) });
  } catch {
    return NextResponse.json({ ok: false, message: "Impossible de récupérer tes commandes pour le moment." }, { status: 502 });
  }
}
