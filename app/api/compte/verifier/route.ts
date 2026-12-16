import { NextResponse } from "next/server";
import { verifierCode, ouvrirSession, emailValide, normaliserEmail, mdpValide, definirMdp } from "@/lib/compte";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

// Vérifie le code reçu par email, crée le compte si besoin, enregistre le mot de passe s'il est fourni et ouvre la session.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = normaliserEmail(String(b.email ?? ""));
  const code = String(b.code ?? "").replace(/\D/g, "");
  if (!emailValide(email) || code.length !== 6) return err(400, "Entre le code à 6 chiffres reçu par email.");
  // Création de compte ou mot de passe oublié : le nouveau mot de passe arrive avec le code.
  // Chaque compte a un mot de passe : il est obligatoire à cette étape.
  const mdp = typeof b.mdp === "string" ? b.mdp : "";
  if (!mdpValide(mdp)) return err(400, "Ton mot de passe doit faire au moins 8 caractères.");
  try {
    const { r, id, nouveau } = await verifierCode(email, code);
    if (r === "expire") return err(400, "Ce code a expiré. Demande-en un nouveau.");
    if (r === "trop-essais") return err(429, "Trop d'essais. Demande un nouveau code.");
    if (r === "invalide") return err(400, "Code incorrect, vérifie l'email reçu.");
    await definirMdp(id!, mdp);
    await ouvrirSession(id!);
    return NextResponse.json({ ok: true, nouveau });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
