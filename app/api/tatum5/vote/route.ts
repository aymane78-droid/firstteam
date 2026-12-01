import { NextResponse } from "next/server";
import { TATUM5_ENABLED } from "@/app/lib/flags";
import { FINALISTES, phaseDu } from "@/app/tatum5/finalistes";
import { enregistrerVote, normaliserEmail, voteBranche } from "@/lib/tatum5-vote";
import { isPrivateKey } from "@/lib/private-link";

export const dynamic = "force-dynamic";

const err = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });

export async function POST(req: Request) {
  if (!TATUM5_ENABLED) return err(404, "Introuvable.");
  let b: { id?: unknown; prenom?: unknown; email?: unknown; consent?: unknown; apercu?: unknown };
  try { b = await req.json(); } catch { return err(400, "Requête invalide."); }

  const id = String(b.id ?? "");
  const prenom = String(b.prenom ?? "").trim().slice(0, 40);
  const email = normaliserEmail(String(b.email ?? "").slice(0, 120));
  if (!FINALISTES.some((f) => f.id === id)) return err(400, "Paire inconnue.");
  if (!prenom) return err(400, "Indique ton prénom.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return err(400, "Cet email n'a pas l'air valide.");
  if (b.consent !== true) return err(400, "Coche la case pour valider ton vote.");

  // Lien d'aperçu : on simule le vote sans rien enregistrer.
  if (isPrivateKey("tatum5-vote", typeof b.apercu === "string" ? b.apercu : undefined)) {
    return NextResponse.json({ ok: true, apercu: true });
  }

  const phase = phaseDu(Date.now());
  if (phase !== "vote" && process.env.T5_VOTE_TEST !== "1") {
    return err(403, phase === "attente" || phase === "candidatures" ? "Le vote n'est pas encore ouvert." : "Le vote est terminé.");
  }
  if (!voteBranche()) return err(503, "Le vote n'est pas encore disponible, réessaie dans quelques minutes.");

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "inconnue";
  try {
    const r = await enregistrerVote({ id, prenom, email, ip });
    if (r === "deja-vote") return err(409, "Cet email a déjà voté. Un seul vote par personne !");
    if (r === "trop-de-votes") return err(429, "Trop de votes depuis cette connexion, réessaie plus tard.");
    return NextResponse.json({ ok: true });
  } catch {
    return err(500, "Petit souci technique, réessaie dans un instant.");
  }
}
