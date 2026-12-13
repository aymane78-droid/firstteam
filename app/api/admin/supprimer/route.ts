import { NextResponse } from "next/server";
import { isPrivateKey } from "@/lib/private-link";
import { supprimerParId } from "@/lib/compte";

export const dynamic = "force-dynamic";

// Suppression d'un compte depuis la page admin (clé privée obligatoire).
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (!isPrivateKey("admin", typeof b.k === "string" ? b.k : undefined)) return NextResponse.json({ ok: false }, { status: 404 });
  if (typeof b.id !== "string" || !/^[\w-]{10,40}$/.test(b.id)) return NextResponse.json({ ok: false, message: "Compte inconnu." }, { status: 400 });
  try {
    const ok = await supprimerParId(b.id);
    return NextResponse.json({ ok, message: ok ? undefined : "Compte introuvable." }, { status: ok ? 200 : 404 });
  } catch {
    return NextResponse.json({ ok: false, message: "Petit souci technique." }, { status: 500 });
  }
}
