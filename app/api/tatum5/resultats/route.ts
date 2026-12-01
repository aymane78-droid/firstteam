import { NextResponse } from "next/server";
import { FINALISTES } from "@/app/tatum5/finalistes";
import { lireResultats, voteBranche } from "@/lib/tatum5-vote";
import { isPrivateKey } from "@/lib/private-link";

export const dynamic = "force-dynamic";

// Résultats du vote (équipe uniquement, contient les emails) : ?k=… et &format=csv pour l'export.
export async function GET(req: Request) {
  const u = new URL(req.url);
  if (!isPrivateKey("tatum5-resultats", u.searchParams.get("k") ?? undefined)) return new NextResponse("Introuvable", { status: 404 });
  if (!voteBranche()) return NextResponse.json({ ok: false, message: "Base de vote non branchée." }, { status: 503 });
  const { comptes, votes } = await lireResultats();

  if (u.searchParams.get("format") === "csv") {
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const nom = (id: string) => FINALISTES.find((f) => f.id === id)?.nom ?? id;
    const lignes = ["sep=,", "date,paire,nom de la paire,prenom,email", ...votes.map((v) => [v.t, v.id, nom(v.id), v.prenom, v.email].map(esc).join(","))];
    return new NextResponse("﻿" + lignes.join("\r\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="votes-tatum5.csv"', "Cache-Control": "no-store" },
    });
  }
  return NextResponse.json({ ok: true, total: votes.length, comptes }, { headers: { "Cache-Control": "no-store" } });
}
