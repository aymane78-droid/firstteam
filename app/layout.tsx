import type { Metadata } from "next";
import "./fonts.css"; // polices locales (app/fonts) : le build ne dépend plus de Google Fonts
import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import MatchPopup from "./components/MatchPopup";
import PopupTournante from "./components/PopupTournante";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CartProvider } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import { OrganizationJsonLd } from "./components/JsonLd";

export const metadata: Metadata = {
  title: "First Team — Le média basket de référence en France",
  description: "Débats, entretiens exclusifs, analyses NBA. Le premier média basket 100% numérique en France.",
  keywords: ["basket", "NBA", "média basket français", "first team", "analyse NBA", "débat basket"],
  openGraph: {
    title: "First Team — Le média basket de référence en France",
    description: "Débats, entretiens exclusifs, analyses NBA. Le premier média basket 100% numérique en France.",
    url: "https://firstteam-group.com",
    siteName: "First Team Group",
    type: "website",
    images: [
      {
        url: "https://firstteam-group.com/icon.png",
        width: 512,
        height: 512,
        alt: "First Team Group",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "First Team — Le média basket de référence en France",
    description: "Débats, entretiens exclusifs, analyses NBA.",
    images: ["https://firstteam-group.com/icon.png"],
  },
  alternates: {
    canonical: "https://firstteam-group.com",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
     <body className="min-h-screen antialiased">
        <OrganizationJsonLd />
        <CartProvider>
          <Header />
          {children}
          <Footer />
          <CartDrawer />
          <MatchPopup />
          <PopupTournante />
        </CartProvider>
        {/* Statistiques de visite et de vitesse (Vercel, sans cookies) */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
