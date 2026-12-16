import { NextResponse } from "next/server";
import { connexionMdp, ouvrirSession, emailValide, normaliserEmail } from "@/lib/compte";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

// Connexion avec email + mot de passe.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = normaliserEmail(String(b.email ?? ""));
  const mdp = String(b.mdp ?? "");
  if (!emailValide(email) || !mdp) return err(400, "Entre ton email et ton mot de passe.");
  try {
    const { r, id } = await connexionMdp(email, mdp);
    if (r === "trop-essais") return err(429, "Trop d'essais. Réessaie dans 15 minutes ou clique sur « Mot de passe oublié ».");
    if (r === "sans-mdp") return err(400, "Ce compte n'a pas encore de mot de passe : clique sur « Mot de passe oublié » pour en créer un.");
    if (r === "inconnu" || r === "faux") return err(400, "Email ou mot de passe incorrect.");
    await ouvrirSession(id!);
    return NextResponse.json({ ok: true });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
