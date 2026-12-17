import { redirect } from "next/navigation";
import { SHOP_ENABLED } from "@/app/lib/flags";
import { isPrivateKey } from "@/lib/private-link";
import { NOEL_PUBLIC, NOEL_FIN } from "@/app/lib/noel";
import ShopPageContent from "@/components/shop/ShopPageContent";

// Catalogue Shopify relu toutes les 5 minutes : un produit créé ou modifié (ex. packs de Noël) apparaît sans redéployer.
export const revalidate = 300;

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  // Shop masqué : visible seulement avec le lien privé /shop?k=… (aperçu avant le lancement)
  if (!SHOP_ENABLED) {
    const { k } = await searchParams;
    if (!isPrivateKey("shop", k)) redirect("/");
  }
  // Packs de Noël : l'encadré est envoyé tant que l'offre n'est pas finie, mais il ne s'affiche
  // qu'à partir de NOEL_DEBUT (vérifié dans le navigateur) : l'ouverture se fait toute seule à l'heure prévue.
  return <ShopPageContent noel={NOEL_PUBLIC && Date.now() < +NOEL_FIN ? "visible" : "masque"} />;
}
