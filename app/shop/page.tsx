import { redirect } from "next/navigation";
import { SHOP_ENABLED } from "@/app/lib/flags";
import { isPrivateKey } from "@/lib/private-link";
import { noelActif } from "@/app/lib/noel";
import ShopPageContent from "@/components/shop/ShopPageContent";

// Catalogue Shopify relu toutes les 5 minutes : un produit créé ou modifié (ex. packs de Noël) apparaît sans redéployer.
export const revalidate = 300;

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  // Shop masqué : visible seulement avec le lien privé /shop?k=… (aperçu avant le lancement)
  if (!SHOP_ENABLED) {
    const { k } = await searchParams;
    if (!isPrivateKey("shop", k)) redirect("/");
  }
  // Packs de Noël : seulement si l'offre est publique (NOEL_PUBLIC) et dans sa période.
  return <ShopPageContent noel={noelActif(Date.now()) ? "visible" : "masque"} />;
}
