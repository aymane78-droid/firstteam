import { NextResponse } from "next/server";
import { verifierCode, ouvrirSession, emailValide, normaliserEmail } from "@/lib/compte";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

// Étape 2 de la connexion : vérifie le code, crée le compte si besoin et ouvre la session.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = normaliserEmail(String(b.email ?? ""));
  const code = String(b.code ?? "").replace(/\D/g, "");
  if (!emailValide(email) || code.length !== 6) return err(400, "Entre le code à 6 chiffres reçu par email.");
  try {
    const { r, id, nouveau } = await verifierCode(email, code);
    if (r === "expire") return err(400, "Ce code a expiré. Demande-en un nouveau.");
    if (r === "trop-essais") return err(429, "Trop d'essais. Demande un nouveau code.");
    if (r === "invalide") return err(400, "Code incorrect, vérifie l'email reçu.");
    await ouvrirSession(id!);
    return NextResponse.json({ ok: true, nouveau });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
