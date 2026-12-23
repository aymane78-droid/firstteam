import { NextResponse } from "next/server";
import { isPrivateKey } from "@/lib/private-link";
import { enregistrerResultats } from "@/lib/big-ticket-store";
import { nettoyerResultats, resultatsComplets } from "@/app/lib/big-ticket";

export const dynamic = "force-dynamic";

// Saisie des résultats officiels du Big Ticket depuis la page admin (clé privée obligatoire).
// Enregistre les résultats et recalcule le classement ; la page publique les affiche à partir de BT_RESULTATS.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (!isPrivateKey("admin", typeof b.k === "string" ? b.k : undefined)) return NextResponse.json({ ok: false }, { status: 404 });
  const r = nettoyerResultats(b.resultats);
  try {
    const classement = await enregistrerResultats(r);
    return NextResponse.json({ ok: true, complets: resultatsComplets(r), joueurs: classement.length });
  } catch {
    return NextResponse.json({ ok: false, message: "Petit souci technique, réessaie." }, { status: 500 });
  }
}
