// Contenu de la page Shop, partagé entre /shop et l'aperçu privé des packs de Noël (/shop/apercu-noel).
import ShopGrid from "@/components/ShopGrid";
import {
  TeaserVideo,
  AnnouncementBar,
  PresentationSection,
  InfoBand,
  PhotoSlider,
  BigMarquee,
  StudioSection,
  ChampionArchiveSection,
} from "@/components/shop/sections";
import FloatingCartButton from "@/components/FloatingCartButton";
import NoelPacks from "@/components/shop/NoelPacks";
import { PACK_PREFIXE } from "@/app/lib/noel";
import { getAllProducts } from "@/lib/shopify-queries";

export default async function ShopPageContent({ noel }: { noel: "masque" | "visible" | "apercu" }) {
  let products: Awaited<ReturnType<typeof getAllProducts>> = [];
  try {
    products = await getAllProducts();
  } catch {
    // fallback: ShopGrid affiche le message d'erreur
  }

  // La grille ne montre que ce qui est en vente (la collection 10 ans). L'ancienne collab est rappelée en bas (archive Champion).
  // Les packs de Noël ont leur propre encadré : on les retire de la grille.
  const packs = products.filter((p) => p.handle.startsWith(PACK_PREFIXE));
  const enVente = products.filter((p) => p.availableForSale && !p.handle.startsWith(PACK_PREFIXE));

  return (
    <main style={{ background: "#0A0A0A" }}>
      <TeaserVideo />
      <AnnouncementBar />
      <PresentationSection />
      {noel !== "masque" && <NoelPacks produits={packs} apercu={noel === "apercu"} />}
      <ShopGrid products={enVente} emptyMessage={products.length ? "La collection 10 ans arrive très bientôt." : undefined} />
      <InfoBand />
      <PhotoSlider />
      <BigMarquee />
      <StudioSection />
      {/* Archive : la collab Champion */}
      <ChampionArchiveSection />
      <FloatingCartButton />
    </main>
  );
}
