import { NextResponse } from "next/server";
import { compteConnecte, majProfil } from "@/lib/compte";

export const dynamic = "force-dynamic";
const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

export async function GET() {
  const c = await compteConnecte();
  if (!c) return NextResponse.json({ ok: true, compte: null });
  return NextResponse.json({ ok: true, compte: { email: c.email, prenom: c.prenom, pseudo: c.pseudo, news: c.news, complet: c.complet } });
}

// Création ou modification du profil : prénom, pseudo (unique, affiché dans les classements), news First Team.
export async function POST(req: Request) {
  const c = await compteConnecte();
  if (!c) return err(401, "Ta session a expiré, reconnecte-toi.");
  const b = await req.json().catch(() => ({}));
  if (!c.complet && b.reglement !== true) return err(400, "Coche la case pour accepter les conditions.");
  try {
    const r = await majProfil(c, { prenom: String(b.prenom ?? ""), pseudo: String(b.pseudo ?? ""), news: b.news === true });
    if (r === "prenom-invalide") return err(400, "Indique ton prénom.");
    if (r === "pseudo-invalide") return err(400, "Pseudo : 3 à 20 caractères, lettres, chiffres, point, tiret ou _.");
    if (r === "pseudo-pris") return err(409, "Ce pseudo est déjà pris, choisis-en un autre.");
    return NextResponse.json({ ok: true });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
