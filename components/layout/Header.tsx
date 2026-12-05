"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, PhoneCall, Search, ShoppingBag, Star, UserRound, X } from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { BRAND_LOGO, BRAND_NAME } from "@/config/brand";
import styles from "./Header.module.css";
import { MORE_BUYER_GUIDES, MORE_SERVICES_RESOURCES, NAV_ITEMS } from "@/data/navigation";
import type { BombShelterSettings } from "@/lib/settingsStore";
import { toTelHref } from "@/utils/telHref";

const categories = NAV_ITEMS.flatMap(item =>
  item.href && item.href !== "/wood-cabins" ? [{ label: item.label, href: item.href }] : []
);
const badges: Record<string, string> = { "/sip-homes": "High-R", "/steel-house-kits": "Installed" };
const sections = [
  { title: "Explore", links: [
    { label: "All Models", href: "/models" }, { label: "Wood Cabins", href: "/wood-cabins" },
    { label: "Multi-Family Homes", href: "/models?q=multi-family" }, ...MORE_SERVICES_RESOURCES,
  ] },
  { title: "Plan Your Build", links: MORE_BUYER_GUIDES },
  { title: "Buyer Resources", links: NAV_ITEMS.find(item => item.label === "Plans")?.children || [] },
];

export function Header({ initialSettings }: { initialSettings: BombShelterSettings }) {
  const pathname = usePathname();
  const { isAuthenticated, logout } = useCustomerAuth();
  const [brandSettings, setBrandSettings] = useState(initialSettings);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {

    const applyData = (data: any) => {
      if (!data) return;
      setBrandSettings(data);
    };

    fetch("/api/bombshelter/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && json?.data) {
          applyData(json.data);
        }
      })
      .catch(() => {});

    const onSettingsUpdate = (e: any) => {
      if (e.detail) {
        applyData(e.detail);
      }
    };

    const onStorage = (e: StorageEvent) => {
      if (e.key === "bombshelter_settings_sync") {
        fetch("/api/bombshelter/settings", { cache: "no-store" })
          .then((r) => r.json())
          .then((json) => {
            if (json?.success && json?.data) {
              applyData(json.data);
            }
          })
          .catch(() => {});
      }
    };

    window.addEventListener("bombshelter-settings-updated", onSettingsUpdate);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener("bombshelter-settings-updated", onSettingsUpdate);
      window.removeEventListener("storage", onStorage);
    };
  }, []);


  useEffect(() => {
    function close() { setMenuOpen(false); }
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && menuButton.current?.getAttribute("aria-expanded") === "true") { close(); menuButton.current.focus(); }
    }
    close();
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;
  const visibility = brandSettings.headerVisibility || {};
  const phone = brandSettings.phone;
  const accountHref = isAuthenticated ? "/account" : "/account/login";
  const accountLabel = isAuthenticated ? "My Account" : "Sign In";
  const displayPhone = toTelHref(phone).replace(/^tel:\+1(\d{3})(\d{3})(\d{4})$/, "+1 ($1) $2-$3");
  const renderCategory = ({ label, href }: { label: string; href: string }) => (
    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
      {label}{badges[href] && <small>{badges[href]}</small>}
    </Link>
  );
  return (
    <header className={styles.header} ref={root}>
      <div className={styles.utility}>
        <div className={styles.utilityInner}>
          {visibility.showPhone !== false && phone && <a className={styles.phone} href={toTelHref(phone)}>
            <span><PhoneCall size={15}/></span>{displayPhone.startsWith("tel:") ? phone : displayPhone}
          </a>}
          <Link href="/plans/reviews" className={styles.reviews}>
            <span aria-hidden="true">{Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill="currentColor"/>)}</span>
            Homeowner reviews
          </Link>
          <div className={styles.utilityLinks}>
            <Link href="/upload-floor-plan">Upload Plans</Link>
            <Link href={accountHref}><UserRound size={13}/>{accountLabel}</Link>
            {isAuthenticated ? <button onClick={logout}>Sign Out</button> : <Link href="/account/signup">Register</Link>}
            <Link href="/contact">Support</Link>
          </div>
        </div>
      </div>
      <div className={styles.mainRow}>
        <Link href="/" className={styles.brand} aria-label={BRAND_NAME + " home"}>
          <Image src={BRAND_LOGO} alt={BRAND_NAME + ".com"} width={204} height={36} priority />
        </Link>
        {visibility.showSearch !== false && <form role="search" action="/models" className={styles.search}>
          <Search aria-hidden="true" size={19}/>
          <input type="search" name="q" aria-label="Search home models" placeholder="Search A-frames, modular homes, ADUs, cabins…" required />
          <button>Search</button>
        </form>}
        <div className={styles.actions}>
          <Link href="/floor-plans" className={styles.bag} aria-label="Shop floor plans" title="Shop floor plans"><ShoppingBag size={23}/></Link>
          <Link className={styles.account} href={accountHref}><UserRound size={16}/>{accountLabel}</Link>
          {visibility.showCta !== false && <Link className={styles.quote} href={brandSettings.ctaLink || "/quote"}>Get Quote <ArrowRight size={17}/></Link>}
        </div>
      </div>
      <div className={styles.navRow}>
        <div className={styles.navInner}>
          <nav className={styles.categories} aria-label="Home types">{categories.map(renderCategory)}</nav>
          <button ref={menuButton} className={styles.more} aria-expanded={menuOpen} aria-controls="header-more" onClick={() => setMenuOpen(!menuOpen)}>
            <span className={styles.desktopMore}>More <ChevronDown size={14}/></span>
            <span className={styles.mobileMore}>{menuOpen ? <X size={18}/> : <Menu size={18}/>} Browse &amp; Resources</span>
          </button>
          {menuOpen && <nav id="header-more" className={styles.panel} aria-label="More navigation" onClick={() => setMenuOpen(false)}>
            <div className={styles.mobileCategories}><strong>Home Types</strong>{categories.map(renderCategory)}</div>
            {sections.map(group => <div key={group.title}><strong>{group.title}</strong>
              {group.links.map(item => <Link key={item.href} href={item.href}>{item.label}</Link>)}
            </div>)}
            <div className={styles.mobileCategories}><strong>Account &amp; Support</strong>
              <Link href={accountHref}>{accountLabel}</Link>
              {isAuthenticated ? <button onClick={logout}>Sign Out</button> : <Link href="/account/signup">Register</Link>}
              <Link href="/contact">Support</Link>
            </div>
          </nav>}
        </div>
      </div>
    </header>
  );
}
