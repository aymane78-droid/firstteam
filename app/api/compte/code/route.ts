import { NextResponse } from "next/server";
import { creerCode, emailValide, normaliserEmail } from "@/lib/compte";
import { envoyerCode, emailBranche } from "@/lib/email";
import { redisBranche } from "@/lib/redis";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

// Étape 1 de la connexion : envoie un code à 6 chiffres à l'adresse donnée.
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  const email = normaliserEmail(String(b.email ?? ""));
  if (!emailValide(email)) return err(400, "Cet email n'a pas l'air valide.");
  if (!redisBranche() || !emailBranche()) return err(503, "Les comptes ne sont pas encore ouverts, réessaie bientôt.");
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "inconnue";
  try {
    const { r, code } = await creerCode(email, ip);
    if (r === "trop-envois") return err(429, "Trop de codes demandés. Attends quelques minutes avant de réessayer.");
    if (r === "trop-ip") return err(429, "Trop de demandes depuis cette connexion, réessaie plus tard.");
    if (!(await envoyerCode(email, code!))) return err(502, "L'email n'a pas pu partir, réessaie dans un instant.");
    return NextResponse.json({ ok: true });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
