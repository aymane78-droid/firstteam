// Maquettes des 7 formats du Quiz du jour (visite privée), en accès privé : /quiz-formats/<clé>/Quiz1Grille.dc.html
// Les fichiers ne sont PAS dans le dépôt (public) : ils sont dans Vercel Blob, sous un dossier au nom secret,
// envoyés avec `node scripts/prive-upload.mjs .prive/quiz-formats quiz-formats`. Sans la bonne clé : 404.
import { NextResponse } from "next/server";
import { isPrivateKey, privateKey } from "@/lib/private-link";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  woff2: "font/woff2", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", svg: "image/svg+xml",
  txt: "text/plain; charset=utf-8", json: "application/json",
};

function urlBlob(pathname: string) {
  const token = process.env.BLOB_READ_WRITE_TOKEN ?? "";
  const storeId = token.split("_")[3]; // vercel_blob_rw_<storeId>_<secret>
  return storeId ? `https://${storeId.toLowerCase()}.public.blob.vercel-storage.com/${pathname}` : null;
}

export async function GET(_req: Request, { params }: { params: Promise<{ k: string; path?: string[] }> }) {
  const { k, path } = await params;
  if (!isPrivateKey("quiz-formats", k)) return new NextResponse("Introuvable", { status: 404 });
  if (!path?.length) return NextResponse.redirect(new URL(`/quiz-formats/${k}/Quiz1Grille.dc.html`, _req.url));

  const rel = path.join("/");
  if (rel.includes("..") || !/^[\w.\-/ ]+$/.test(rel)) return new NextResponse("Introuvable", { status: 404 });
  const url = urlBlob(`prive/${privateKey("quiz-formats-fichiers")}/${rel}`);
  if (!url) return new NextResponse("Stockage non configuré", { status: 503 });

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return new NextResponse("Introuvable", { status: 404 });
  const ext = rel.split(".").pop()?.toLowerCase() ?? "";
  return new NextResponse(res.body, {
    headers: {
      "Content-Type": TYPES[ext] ?? "application/octet-stream",
      "Cache-Control": "private, max-age=300",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
