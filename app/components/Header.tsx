"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { TRAVEL_ENABLED, SHOP_ENABLED, TATUM5_ENABLED, COMPTE_PUBLIC } from "../lib/flags";
import { btOuvert } from "../lib/big-ticket";

const ANTON = { fontFamily: "var(--font-anton), Anton, Impact, sans-serif" };
const MANROPE = (w: number) => ({ fontFamily: "var(--font-manrope), Manrope, sans-serif", fontWeight: w });

const NAV_LINKS = [
  { label: "Contenus",     href: "/contenus" },
  { label: "L'équipe",     href: "/qui-nous-sommes" },
  { label: "Sponsors",     href: "/partenaires" },
  ...(TATUM5_ENABLED ? [{ label: "Concours", href: "/tatum5" }] : []),
  ...(SHOP_ENABLED ? [{ label: "Shop", href: "/shop" }] : []),
  ...(TRAVEL_ENABLED ? [{ label: "Travel", href: "/travel" }] : []),
] as { label: string; href: string; rouge?: boolean }[];

// Big Ticket : en rouge, en dernier ; ajouté dans le navigateur à partir de l'ouverture du jeu.
const LIEN_BT = { label: "Big Ticket", href: "/big-ticket", rouge: true };

// Bouton de droite : « Mon compte » (remplace « Nous contacter », qui reste dans le pied de page).
const CTA = COMPTE_PUBLIC
  ? { label: "Mon compte", href: "/compte" }
  : { label: "Nous contacter", href: "mailto:firstteam@influxcrew.com?subject=Contact%20depuis%20le%20site%20First%20Team" };

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [pastVideo, setPastVideo] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [bt, setBt] = useState(false);
  useEffect(() => {
    const verifier = () => setBt(btOuvert(Date.now()));
    verifier();
    const t = setInterval(verifier, 30_000);
    return () => clearInterval(t);
  }, []);
  const liens = bt ? [...NAV_LINKS, LIEN_BT] : NAV_LINKS;

  useEffect(() => {
    const fn = () => {
      setScrolled(window.scrollY > 40);
      setPastVideo(window.scrollY > window.innerHeight - 80);
    };
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { setOpen(false); }, [pathname]);

  if (isHome && !pastVideo) return null;
  if ((pathname?.startsWith("/quiz") || pathname?.startsWith("/tombola"))) return null; // page quiz plein écran

  return (
    <header className="header-wrap" style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(255,255,255,0.97)",
      backdropFilter: "blur(12px)",
      borderBottom: "1px solid #eee",
      transition: "all 0.3s ease",
      display: "flex", alignItems: "center", justifyContent: "space-between",
    }}>
      {/* Logo + Desktop nav — groupe gauche */}
      <div className="header-inner-left" style={{ display: "flex", alignItems: "center", gap: 48 }}>
        <Link href="/" className="nav-logo-link">
          <Image src="/media/logo/ft-monogramme-noir.png" alt="First Team" fill priority style={{ objectFit: "contain", objectPosition: "left" }} />
        </Link>

        <nav style={{ display: "flex", gap: 36, alignItems: "center" }} className="header-mobile-nav hidden lg:flex">
          {liens.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="nav-link"
              style={{
                ...MANROPE(600),
                fontSize: 14,
                color: item.rouge || pathname === item.href ? "#FE0000" : "#0A0A0A",
                fontWeight: item.rouge ? 800 : 600,
                textDecoration: "none",
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* CTA + burger */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Icône — mobile uniquement */}
        <Link
          href={CTA.href}
          className="header-mail-icon"
          aria-label={CTA.label}
          title={CTA.label}
          style={{ color: "#FE0000", padding: 10, textDecoration: "none" }}
        >
          {COMPTE_PUBLIC ? (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
            </svg>
          ) : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          )}
        </Link>
        {/* CTA texte — desktop uniquement */}
        <Link href={CTA.href} className="pill-btn pill-btn-red header-contact-cta" style={{ fontSize: 13, padding: "10px 20px" }}>
          {CTA.label} →
        </Link>
        <button
          onClick={() => setOpen(!open)}
          className="header-burger lg:hidden"
          style={{ color: "#0A0A0A", background: "none", border: "none", cursor: "pointer", padding: 4 }}
          aria-label="Menu"
        >
          {open ? (
            <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ width: 24, height: 24 }}>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5" fill="none" style={{ width: 24, height: 24 }}>
              <path d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="header-dropdown-top" style={{
          background: "white", borderBottom: "1px solid #eee",
          padding: "16px 40px 24px",
        }}>
          {liens.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              style={{
                ...MANROPE(600), display: "block", fontSize: 15,
                color: item.rouge ? "#FE0000" : "#0A0A0A", textDecoration: "none",
                padding: "14px 0", borderBottom: "1px solid #f0f0f0",
              }}
            >
              {item.label}
            </Link>
          ))}
          <Link href={CTA.href} className="pill-btn pill-btn-red" style={{ marginTop: 20, fontSize: 13, display: "inline-flex" }}>
            {CTA.label} →
          </Link>
        </div>
      )}
    </header>
  );
}
