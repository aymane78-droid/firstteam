import { redirect } from "next/navigation";
import { SHOP_ENABLED } from "@/app/lib/flags";
import { isPrivateKey } from "@/lib/private-link";
import ShopGrid from "@/components/ShopGrid";
import {
  TeaserVideo,
  AnnouncementBar,
  PresentationSection,
  InfoBand,
  PhotoSlider,
  BigMarquee,
  StudioSection,
} from "@/components/shop/sections";
import FloatingCartButton from "@/components/FloatingCartButton";
import { getAllProducts } from "@/lib/shopify-queries";

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  // Shop masqué : visible seulement avec le lien privé /shop?k=… (aperçu avant le lancement)
  if (!SHOP_ENABLED) {
    const { k } = await searchParams;
    if (!isPrivateKey("shop", k)) redirect("/");
  }
  let products: Awaited<ReturnType<typeof getAllProducts>> = [];
  try {
    products = await getAllProducts();
  } catch {
    // fallback: ShopGrid affiche le message d'erreur
  }

  // En haut : ce qui est en vente (la collection 10 ans). En bas : les produits épuisés des capsules passées.
  const enVente = products.filter((p) => p.availableForSale);
  const epuises = products.filter((p) => !p.availableForSale);

  return (
    <main style={{ background: "#0A0A0A" }}>
      <TeaserVideo />
      <AnnouncementBar />
      <PresentationSection />
      <ShopGrid products={enVente} emptyMessage={products.length ? "La collection 10 ans arrive très bientôt." : undefined} />
      <InfoBand />
      <PhotoSlider />
      <BigMarquee />
      <StudioSection />
      {/* Anciennes capsules (épuisées) */}
      {epuises.length > 0 && <ShopGrid
        products={epuises}
        id="capsules-passees"
        eyebrow="· ARCHIVE"
        title={<>Les capsules<br />passées.</>}
      />}
      <FloatingCartButton />
    </main>
  );
}
