"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Phone,
  Search,
  Menu,
  X,
  ChevronDown,
  Shield,
  Truck,
  HelpCircle,
  DollarSign,
  CreditCard,
  Compass,
  BookOpen,
  FolderOpen,
  Layers,
  Home,
  FileText,
  Play,
  Info,
  PhoneCall,
  Star,
  User,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useCustomerAuth } from "@/context/CustomerAuthContext";
import { Button } from "@/components/ui/Button";
import { toTelHref } from "@/utils/telHref";
import type { BombShelterSettings } from "@/lib/settingsStore";
import {
  NAV_ITEMS,
  MORE_BUYER_GUIDES,
  MORE_SERVICES_RESOURCES,
} from "@/data/navigation";

export function Header({ initialSettings }: { initialSettings: BombShelterSettings }) {
  const pathname = usePathname();
  const router = useRouter();
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const [mounted, setMounted] = useState(false);
  const [headerQuery, setHeaderQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileDropdown, setMobileDropdown] = useState<string | null>(null);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [brandSettings, setBrandSettings] = useState<BombShelterSettings | null>(initialSettings);
  const [logoSrc, setLogoSrc] = useState<string>("/images/affordable/amish-built-cabins.webp");
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setMounted(true);
    const applyData = (data: any) => {
      if (!data) return;
      setBrandSettings(data);
      const rawLogo = data.logo_url || data.logoUrl;
      if (rawLogo && !/bomb|logo\.png|newmodularlogo/i.test(rawLogo)) {
        setLogoSrc(rawLogo);
      } else {
        setLogoSrc("/images/affordable/amish-built-cabins.webp");
      }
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

  const moreIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    Truck,
    HelpCircle,
    DollarSign,
    CreditCard,
    Compass,
    BookOpen,
    FolderOpen,
    Layers,
    Home,
    FileText,
    Play,
    Info,
    Shield,
    PhoneCall,
  };

  const phoneDigits = (brandSettings?.phone || "812-595-4033").replace(/\D/g, "").slice(-10);
  const phoneDisplay =
    phoneDigits.length === 10
      ? `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`
      : brandSettings?.phone || "812-595-4033";
  // Keep this site's original category navigation and More menu. Shared brand
  // settings can contain a shorter navigation intended for another storefront.
  const navItems = NAV_ITEMS;
  const announcementText = brandSettings?.announcementText?.startsWith("DEFCON")
    ? "Find your dream home: explore affordable prefab & modular homes!"
    : brandSettings?.announcementText;
  const announcementVisible = brandSettings?.announcementEnabled !== false &&
    brandSettings?.headerVisibility?.showAnnouncement !== false &&
    Boolean(brandSettings?.announcementText);
  const phoneVisible = brandSettings?.headerVisibility?.showPhone !== false;
  const searchVisible = brandSettings?.headerVisibility?.showSearch !== false;

  const getMoreIcon = (name: string) => {
    return moreIcons[name] || Info;
  };

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full shadow-md">
      {/* ── Top Utility Ribbon (Red Bar with Phone, Rating & Quick Links) ── */}
      <div className="bg-[#0b223a] text-white select-none w-full border-b border-black/10 overflow-hidden">
        <div className="mx-auto flex w-full max-w-[1560px] items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:gap-3 sm:px-5 sm:py-2 sm:text-xs 2xl:px-8">
          {/* Left: Phone */}
          {phoneVisible && <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <a
              href={toTelHref(phoneDigits || "8125954033")}
              className="inline-flex items-center gap-1.5 sm:gap-2 hover:text-white/85 transition-colors group shrink-0"
            >
              <span className="w-5 h-5 sm:w-5.5 sm:h-5.5 rounded-full bg-[#10263c] text-white flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs shrink-0">
                <PhoneCall className="w-2.5 sm:w-3 h-2.5 sm:h-3 stroke-[2.5] text-white" />
              </span>
              <span className="hidden font-extrabold tracking-tight text-white whitespace-nowrap text-xs sm:inline sm:text-[13px] lg:text-[14px]">
                +1 {phoneDisplay}
              </span>
            </a>
          </div>}

          {announcementVisible && (
            <a
              href={brandSettings?.announcementLink || "/quote"}
              title={announcementText}
              className="min-w-0 flex-1 truncate text-center text-[10px] font-extrabold tracking-tight text-amber-300 hover:text-amber-100 sm:text-[11px] lg:text-xs"
            >
              {announcementText}
            </a>
          )}

          {/* Center: Rating & Social Proof */}
          <div className="hidden 2xl:flex items-center gap-2 text-white/95 shrink-0">
            <span className="text-amber-300 text-[10px]">●</span>
            <div className="flex items-center gap-0.5 text-amber-300">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
              ))}
            </div>
            <span className="font-semibold text-white text-[11px] sm:text-xs tracking-tight">
              Trusted by 1,000,000 Followers
            </span>
          </div>

          {/* Right: Quick Action Links */}
          <div className="flex items-center gap-2 sm:gap-3 text-white/90 font-medium text-[11px] sm:text-[12px] shrink-0">
            <Link
              href="/upload-floor-plan"
              className="hidden md:inline hover:text-white transition-colors whitespace-nowrap"
            >
              Upload Plans
            </Link>
            <span className="hidden md:inline text-white/40">|</span>
            {mounted && isAuthenticated && customer ? (
              <>
                <Link
                  href="/account"
                  className="hover:text-amber-200 transition-colors inline-flex items-center gap-1.5 text-white font-bold whitespace-nowrap"
                >
                  <span className="w-4 h-4 rounded-full bg-amber-400 text-black flex items-center justify-center text-[10px] font-black">
                    {customer.name?.charAt(0)?.toUpperCase() || "U"}
                  </span>
                  <span>Hi, {customer.name?.split(" ")[0]}</span>
                </Link>
                <span className="text-white/40">|</span>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="hover:text-white transition-colors whitespace-nowrap text-white/80 hover:text-white cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/account/login"
                  className="hover:text-white transition-colors inline-flex items-center gap-1 text-white font-semibold whitespace-nowrap"
                >
                  <User className="w-3 h-3 text-amber-300 stroke-[2.5]" />
                  <span>Sign In</span>
                </Link>
                <span className="hidden sm:inline text-white/40">|</span>
                <Link
                  href="/account/signup"
                  className="hidden sm:inline hover:text-white transition-colors whitespace-nowrap"
                >
                  Register
                </Link>
              </>
            )}
            <span className="hidden lg:inline text-white/40">|</span>
            <Link
              href="/contact"
              className="hidden lg:inline hover:text-white transition-colors whitespace-nowrap"
            >
              Support
            </Link>
          </div>
        </div>
      </div>

      {/* ── Main Header Row ── */}
      <div className="w-full bg-white text-[#10263c] border-b border-gray-200">
        <div className="site-container h-[72px] sm:h-[88px] lg:h-[96px] flex items-center justify-between gap-2 sm:gap-5 xl:gap-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-block group">
              {logoError ? (
                <div className="flex items-center gap-2 py-1 select-none">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#996909] flex items-center justify-center text-white shadow-md">
                    <Shield className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2.5]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-display font-black text-lg sm:text-xl tracking-tighter text-[#10263c] leading-none">
                      Amish Built <span className="text-[#996909]">Cabins</span>
                    </span>
                    <span className="text-[9px] font-mono tracking-widest text-gray-500 uppercase mt-0.5">
                      Find your place to call home
                    </span>
                  </div>
                </div>
              ) : (
                <Image
                  src={logoSrc}
                  alt="Amish Built Cabins"
                  width={720}
                  height={240}
                  priority
                  unoptimized
                  onError={() => {
                    if (logoSrc !== "/images/affordable/amish-built-cabins.webp") {
                      setLogoSrc("/images/affordable/amish-built-cabins.webp");
                    } else {
                      setLogoError(true);
                    }
                  }}
                  // The spark sits above the lettering, so nudge up ~18% to centre the letters on the row
                  className="h-12 xs:h-14 sm:h-16 lg:h-[72px] xl:h-[76px] w-auto max-w-[150px] xs:max-w-[180px] sm:max-w-none object-contain object-left transition-transform group-hover:scale-[1.02]"
                />
              )}
            </Link>
          </div>

          {/* Search (Desktop) — sends the query to the models catalog */}
          {searchVisible && <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = headerQuery.trim();
              const url = q ? `/models?q=${encodeURIComponent(q)}` : "/models";
              // The catalog reads ?q on mount, so reload it when searching from the catalog itself
              if (pathname === "/models") window.location.assign(url);
              else router.push(url);
            }}
            // Light grey pill search with an inset black "Search" button
            className="group/search hidden lg:flex justify-self-center w-full max-w-[420px] xl:max-w-[480px] items-center h-9 xl:h-9.5 pl-3.5 pr-1 rounded-full bg-white border border-[#e2e2e5] hover:border-[#d4d4d8] focus-within:bg-white focus-within:border-[#10263c] focus-within:shadow-[0_0_0_3px_rgba(10,10,10,0.06)] transition-all"
          >
            <Search
              className="w-4 h-4 shrink-0 text-[#71717a] group-focus-within/search:text-[#10263c] transition-colors"
              aria-hidden="true"
            />
            <input
              type="search"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Search homes, models, or floor plans..."
              aria-label="Search homes and models"
              className="flex-1 min-w-0 bg-transparent px-2.5 text-xs xl:text-[13px] text-[#10263c] placeholder-[#71717a] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="submit"
              className="shrink-0 h-7 xl:h-7.5 px-3.5 rounded-full bg-[#102d49] hover:bg-[#0a2239] text-white text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#996909]"
            >
              Search
            </button>
          </form>}

          {/* Contact */}
          <div className="justify-self-end flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Red call button (same style as the site's primary buttons); icon-only on small screens */}
            {phoneVisible && <a
              href={toTelHref(phoneDigits || "8125954033")}
              className="group/call inline-flex items-center justify-center gap-2 whitespace-nowrap h-8 w-8 sm:h-8.5 sm:w-8.5 md:w-auto lg:h-9 xl:h-9.5 md:px-4 rounded-[5px] gold-finish font-semibold text-xs xl:text-[13px] shadow-[0_4px_14px_rgba(130,88,12,0.25)] hover:shadow-[0_6px_18px_rgba(130,88,12,0.35)] transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#996909]"
              aria-label={`Call ${phoneDisplay}`}
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden md:inline">Call {phoneDisplay}</span>
            </a>}
            {brandSettings?.headerVisibility?.showCta !== false && (
              <Link
                href={brandSettings?.ctaLink || "/quote"}
                className="hidden sm:inline-flex items-center justify-center h-8.5 lg:h-9 xl:h-9.5 px-3 rounded-[5px] gold-finish font-semibold text-xs xl:text-[13px] whitespace-nowrap transition-colors"
              >
                {brandSettings?.ctaLabel || "Request Consultation"}
              </Link>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => { setMobileMenuOpen(!mobileMenuOpen); setMobileDropdown(null); }}
              className="xl:hidden p-2 text-[#10263c] hover:text-[#996909] transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Navigation Bar Below (Dark, category links) ───────────────────────────── */}
      <div className="hidden xl:block bg-[#102d49] border-b border-[#222429]">
        <div className="mx-auto w-full max-w-[1560px] px-3 2xl:px-6">
          <div className="flex items-stretch overflow-visible">
            <nav className="flex-1 flex items-stretch justify-between flex-nowrap overflow-visible min-w-0">
            {navItems.map((item) => (
              <div
                key={item.label}
                className="relative group shrink-0 flex h-9 xl:h-10"
                onMouseEnter={() => item.hasDropdown && setActiveDropdown(item.label)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                {(!item.href || item.href === "#") && item.hasDropdown ? (
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={activeDropdown === item.label}
                    onClick={() => setActiveDropdown(activeDropdown === item.label ? null : item.label)}
                    className={`relative flex items-center gap-0.5 xl:gap-1 px-0.5 2xl:px-1 text-[10px] 2xl:text-[11px] 3xl:text-[11.5px] font-display font-bold tracking-[0.02em] uppercase whitespace-nowrap transition-colors hover:text-white after:absolute after:inset-x-1 xl:after:inset-x-1.5 after:bottom-0 after:h-[2px] after:bg-[#996909] after:origin-left after:transition-transform after:duration-200 group-hover:after:scale-x-100 ${
                    item.href && item.href !== "/" && item.href !== "#" && pathname?.startsWith(item.href)
                      ? "text-white after:scale-x-100"
                      : "text-white/85 after:scale-x-0"
                  }`}
                  >
                  <span>
                    {item.label === "ADUs & Granny Pods" ? (
                      <>
                        <span className="hidden 2xl:inline">ADUs &amp; Granny Pods</span>
                        <span className="2xl:hidden">ADUs</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </span>
                  {item.hasDropdown && (
                    <ChevronDown className="w-3 h-3 text-white/60 group-hover:text-white transition-transform duration-200 group-hover:rotate-180" />
                  )}
                  </button>
                ) : (
                <Link
                  href={item.href || "/"}
                  className={`relative flex items-center gap-1 px-0.5 2xl:px-1 text-[10px] 2xl:text-[11px] 3xl:text-[11.5px] font-display font-bold tracking-[0.02em] uppercase whitespace-nowrap transition-colors hover:text-white after:absolute after:inset-x-1 xl:after:inset-x-1.5 after:bottom-0 after:h-[2px] after:bg-[#996909] after:origin-left after:transition-transform after:duration-200 group-hover:after:scale-x-100 ${
                    item.href && item.href !== "/" && item.href !== "#" && pathname?.startsWith(item.href)
                      ? "text-white after:scale-x-100"
                      : "text-white/85 after:scale-x-0"
                  }`}
                >
                  <span>
                    {item.label === "ADUs & Granny Pods" ? (
                      <>
                        <span className="hidden 2xl:inline">ADUs &amp; Granny Pods</span>
                        <span className="2xl:hidden">ADUs</span>
                      </>
                    ) : (
                      item.label
                    )}
                  </span>
                  {item.badge && (
                    <span className="inline-flex items-center px-1.5 py-[2px] rounded-full bg-[#f4c653] text-[#10263c] font-sans font-extrabold text-[8.5px] xl:text-[9px] leading-none normal-case tracking-normal shadow-xs">
                      {item.badge}
                    </span>
                  )}
                  {item.hasDropdown && (
                    <ChevronDown className="w-3 h-3 text-white/60 group-hover:text-white transition-transform duration-200 group-hover:rotate-180" />
                  )}
                </Link>
                )}

                {/* Dropdown Menu */}
                {item.hasDropdown && activeDropdown === item.label && (
                  item.children?.length ? (
                    <div className="absolute top-full right-0 w-[260px] p-2 bg-white border border-gray-200/90 rounded-[6px] shadow-2xl z-50 text-[#10263c] animate-in fade-in zoom-in-95 duration-150">
                      {item.children
                        .map((child) => (
                          <Link
                            key={child.label}
                            href={child.href}
                            onClick={() => setActiveDropdown(null)}
                            className="flex items-center justify-between px-3 py-2 rounded hover:bg-gray-50 text-xs font-display font-bold uppercase tracking-wide text-[#10263c] hover:text-[#996909] transition-colors"
                          >
                            <span>{child.label}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                          </Link>
                        ))}
                    </div>
                  ) : (
                  <div className="absolute top-full right-0 w-[580px] max-w-[94vw] p-4 bg-white border border-gray-200/90 rounded-[6px] shadow-2xl z-50 text-[#10263c] animate-in fade-in zoom-in-95 duration-150">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-3">
                      {/* Column 1: Buyer Guides & Logistics */}
                      <div>
                        <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#996909] pb-1.5 border-b border-gray-100 mb-2 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#996909]" />
                          <span>Buyer Guides &amp; Logistics</span>
                        </div>
                        <div className="space-y-0.5">
                          {MORE_BUYER_GUIDES.map((option) => {
                            const IconComponent = getMoreIcon(option.iconName);
                            return (
                              <Link
                                key={option.label}
                                href={option.href}
                                onClick={() => setActiveDropdown(null)}
                                className="flex items-start gap-2.5 p-2 rounded hover:bg-gray-50 text-[#334155] transition-colors group"
                              >
                                <div className="p-1.5 rounded bg-red-50 text-[#996909] group-hover:bg-[#996909] group-hover:text-white transition-colors shrink-0 mt-0.5">
                                  <IconComponent className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-display font-bold uppercase tracking-wide text-[#10263c] group-hover:text-[#996909] leading-snug transition-colors">
                                    {option.label}
                                  </div>
                                  <div className="text-[10.5px] text-gray-500 font-sans font-normal leading-tight mt-0.5 truncate">
                                    {option.desc}
                                  </div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>

                      {/* Column 2: Services & Planning */}
                      <div>
                        <div className="text-[10px] font-display font-bold uppercase tracking-wider text-gray-600 pb-1.5 border-b border-gray-100 mb-2 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                          <span>Services &amp; Planning</span>
                        </div>
                        <div className="space-y-0.5">
                          {MORE_SERVICES_RESOURCES.map((option) => {
                            const IconComponent = getMoreIcon(option.iconName);
                            return (
                              <Link
                                key={option.label}
                                href={option.href}
                                onClick={() => setActiveDropdown(null)}
                                className="flex items-start gap-2.5 p-2 rounded hover:bg-gray-50 text-[#334155] transition-colors group"
                              >
                                <div className="p-1.5 rounded bg-gray-100 text-gray-700 group-hover:bg-[#996909] group-hover:text-white transition-colors shrink-0 mt-0.5">
                                  <IconComponent className="w-3.5 h-3.5" />
                                </div>
                                <div className="min-w-0">
                                  <div className="text-xs font-display font-bold uppercase tracking-wide text-[#10263c] group-hover:text-[#996909] leading-snug transition-colors">
                                    {option.label}
                                  </div>
                                  <div className="text-[10.5px] text-gray-500 font-sans font-normal leading-tight mt-0.5 truncate">
                                    {option.desc}
                                  </div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                  )
                )}
              </div>
            ))}
            </nav>
          </div>
        </div>
      </div>

      {/* ── Mobile Hamburger Drawer (Dark Background) ────────────────────────── */}
      {mobileMenuOpen && (
        <div className="xl:hidden max-h-[70dvh] overflow-y-auto bg-[#102d49] border-b border-white px-4 py-5 space-y-4 text-white">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = headerQuery.trim();
              const url = q ? `/models?q=${encodeURIComponent(q)}` : "/models";
              setMobileMenuOpen(false);
              if (pathname === "/models") window.location.assign(url);
              else router.push(url);
            }}
            className="relative"
          >
            <input
              type="search"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Search homes, cabins, models..."
              className="w-full bg-[#181a1d] text-white text-xs placeholder-[#71717a] border border-[#2a2d31] rounded-lg pl-8 pr-16 py-2 focus:outline-none focus:border-[#996909]"
            />
            <Search className="w-4 h-4 text-[#71717a] absolute left-2.5 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded bg-[#996909] text-white text-[10px] font-bold uppercase"
            >
              Go
            </button>
          </form>

          <nav className="flex flex-col space-y-1">
            {navItems.map((item) => {
              if (item.hasDropdown) {
                return (
                  <div key={item.label} className="border-b border-[#1f2226] pb-1">
                    <button
                      aria-expanded={mobileDropdown === item.label}
                      onClick={() => setMobileDropdown(mobileDropdown === item.label ? null : item.label)}
                      className="w-full flex items-center justify-between px-3 py-2 text-sm font-display font-bold tracking-wider uppercase text-white hover:text-[#996909] hover:bg-white/5 rounded-md transition-colors"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#71717a] transition-transform ${
                          mobileDropdown === item.label ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {mobileDropdown === item.label && item.children && (
                      <div className="pl-3 pr-2 py-2 space-y-1">
                        {item.children.map((child) => (
                          <Link
                            key={child.href}
                            href={child.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block px-3 py-2 text-xs text-[#cbd5e1] hover:text-white"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                    {mobileDropdown === item.label && !item.children && (
                      <div className="pl-3 pr-2 py-2 space-y-1 bg-[#102d49] rounded-lg mb-2 border border-[#2a2d31]">
                        <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#996909] px-2 py-1">
                          Buyer Guides &amp; Logistics
                        </div>
                        {MORE_BUYER_GUIDES.map((guide) => (
                          <Link
                            key={guide.label}
                            href={guide.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between px-3 py-1.5 text-xs text-[#cbd5e1] hover:text-white hover:bg-white/5 rounded transition-colors"
                          >
                            <span>{guide.label}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#71717a]" />
                          </Link>
                        ))}
                        <div className="text-[10px] font-display font-bold uppercase tracking-wider text-[#94a3b8] px-2 pt-2 py-1">
                          Services &amp; Planning
                        </div>
                        {MORE_SERVICES_RESOURCES.map((res) => (
                          <Link
                            key={res.label}
                            href={res.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className="flex items-center justify-between px-3 py-1.5 text-xs text-[#cbd5e1] hover:text-white hover:bg-white/5 rounded transition-colors"
                          >
                            <span>{res.label}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#71717a]" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.label}
                  href={item.href || "/"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 text-sm font-display font-bold tracking-wider uppercase text-white hover:text-[#996909] hover:bg-white/5 rounded-md border-b border-[#1f2226] transition-colors"
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#f4c653] text-[#10263c] font-sans font-extrabold text-[10px] leading-none normal-case tracking-normal">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-[#1f2226] flex flex-col gap-2.5">
            {mounted && isAuthenticated && customer ? (
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white">
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 font-bold hover:text-[#996909]"
                >
                  <User className="w-4 h-4 text-amber-300" />
                  <span>Account: {customer.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="text-gray-400 hover:text-white font-semibold"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/account/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-xs"
                >
                  Sign In
                </Link>
                <Link
                  href="/account/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-center rounded-lg gold-finish font-bold text-xs"
                >
                  Register
                </Link>
              </div>
            )}
            {phoneVisible && <a
              href={toTelHref(brandSettings?.phone || "812-595-4033")}
              className="flex items-center gap-2 text-white font-display font-bold text-sm tracking-wide"
            >
              <Phone className="w-4 h-4 text-[#996909]" />
              <span>{brandSettings?.phone || "812-595-4033"}</span>
            </a>}
            {brandSettings?.headerVisibility?.showCta !== false && <Button
              asLink
              href={brandSettings?.ctaLink || "/quote"}
              size="sm"
              showArrow
              onClick={() => setMobileMenuOpen(false)}
            >
              {brandSettings?.ctaLabel || "Request Consultation"}
            </Button>}
          </div>
        </div>
      )}
    </header>
  );
}
