import { NextResponse } from "next/server";
import { creerCode, compteAvecMdp, emailValide, mdpValide, normaliserEmail } from "@/lib/compte";
import { envoyerCode, emailBranche } from "@/lib/email";
import { redisBranche } from "@/lib/redis";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

// Création de compte : vérifie l'email et le mot de passe, puis envoie un code pour confirmer l'adresse.
// Le mot de passe est enregistré à l'étape suivante (/api/compte/verifier), une fois l'email confirmé.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = normaliserEmail(String(b.email ?? ""));
  if (!emailValide(email)) return err(400, "Cet email n'a pas l'air valide.");
  if (!mdpValide(String(b.mdp ?? ""))) return err(400, "Ton mot de passe doit faire au moins 8 caractères.");
  if (!redisBranche() || !emailBranche()) return err(503, "Les comptes ne sont pas encore ouverts, réessaie bientôt.");
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
  try {
    if (await compteAvecMdp(email)) return err(409, "Un compte existe déjà avec cet email : connecte-toi, ou clique sur « Mot de passe oublié ».");
    const { r, code } = await creerCode(email, ip);
    if (r === "trop-envois") return err(429, "Trop de codes demandés. Attends quelques minutes avant de réessayer.");
    if (r === "trop-ip") return err(429, "Trop de demandes depuis cette connexion, réessaie plus tard.");
    if (!(await envoyerCode(email, code!))) return err(502, "L'email n'a pas pu partir, réessaie dans un instant.");
    return NextResponse.json({ ok: true });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
