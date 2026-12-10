import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isPrivateKey } from "@/lib/private-link";
import ShopPageContent from "@/components/shop/ShopPageContent";

// Aperçu privé du Shop avec les packs de Noël, avant leur lancement public : /shop/apercu-noel?k=<clé>.
// La clé est dérivée du secret BLOB_READ_WRITE_TOKEN (privateKey("noel")). Sans elle : page introuvable.
export const metadata: Metadata = { title: "Aperçu packs de Noël — First Team", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ApercuNoelPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const { k } = await searchParams;
  if (!isPrivateKey("noel", k)) notFound();
  return <ShopPageContent noel="apercu" />;
}
