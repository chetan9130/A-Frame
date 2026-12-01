"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Phone, Mail, Clock, MapPin, Youtube, Twitter, Facebook, Instagram, Linkedin, Music2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { toTelHref } from "@/utils/telHref";
import type { BombShelterSettings } from "@/lib/settingsStore";

const FOOTER_COLUMNS = [
  {
    title: "Homes & Models",
    links: [
      { label: "All Models Catalog", href: "/models" },
      { label: "Bomb Shelters & Bunkers", href: "/bomb-shelters" },
      { label: "Modular Homes", href: "/modular-homes" },
      { label: "Steel Barndominiums", href: "/barndominiums" },
      { label: "Cabins & Retreats", href: "/cabins" },
      { label: "Safe Rooms & ADUs", href: "/adus" },
      { label: "Home Floor Plans", href: "/floor-plans" },
      { label: "Curated Collections", href: "/collections" },
    ],
  },
  {
    title: "Logistics & Planning",
    links: [
      { label: "Delivery & Rigging", href: "/delivery" },
      { label: "How It Works (5 Steps)", href: "/how-it-works" },
      { label: "Turnkey Pricing", href: "/pricing" },
      { label: "Financing & Loans", href: "/financing" },
      { label: "Interactive Quote Wizard", href: "/quote" },
      { label: "Upload Your Plans", href: "/upload-floor-plan" },
    ],
  },
  {
    title: "Company & Media",
    links: [
      { label: "About Amish Built Cabins", href: "/about" },
      { label: "Technical Blogs", href: "/blogs" },
      { label: "Frequently Asked Questions", href: "/faqs" },
      { label: "Factory Video Gallery", href: "/videos" },
      { label: "Buyer Resources & Manuals", href: "/resources" },
      { label: "Contact Our Team", href: "/contact" },
    ],
  },
];

const SOCIALS = [
  { label: "Facebook", icon: Facebook, href: "https://facebook.com" },
  { label: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { label: "YouTube", icon: Youtube, href: "https://youtube.com" },
  { label: "Twitter", icon: Twitter, href: "https://twitter.com" },
];

export function Footer({ initialSettings }: { initialSettings: BombShelterSettings }) {
  const pathname = usePathname();
  const [brandSettings, setBrandSettings] = useState<BombShelterSettings | null>(initialSettings);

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

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const phone = brandSettings?.phone || "812-595-4033";
  const email = brandSettings?.email && !/bombshelters/i.test(brandSettings.email) ? brandSettings.email : "info@amishbuiltcabins.com";
  const socialLinks = brandSettings?.social_links || brandSettings?.socialLinks || {};
  const footerColumns = Array.isArray(brandSettings?.footerColumns) && brandSettings.footerColumns.length
    ? brandSettings.footerColumns
    : FOOTER_COLUMNS;
  const footerLinks = Array.isArray(brandSettings?.footerLinks) ? brandSettings.footerLinks : [];
  const configuredCompanyName = brandSettings?.company_name || brandSettings?.companyName;
  const companyName = !configuredCompanyName || /bombshelters/i.test(configuredCompanyName) ? "Amish Built Cabins" : configuredCompanyName;

  const dynamicSocials = [
    { label: "Facebook", icon: Facebook, href: socialLinks.facebook },
    { label: "Instagram", icon: Instagram, href: socialLinks.instagram },
    { label: "YouTube", icon: Youtube, href: socialLinks.youtube },
    { label: "X / Twitter", icon: Twitter, href: socialLinks.x || socialLinks.twitter },
    { label: "TikTok", icon: Music2, href: socialLinks.tiktok },
    { label: "LinkedIn", icon: Linkedin, href: socialLinks.linkedin },
  ].filter((item) => typeof item.href === "string" && item.href.trim().length > 0);

  return (
    <footer className="bg-[#0b223a] text-white text-[13px] border-t-2 border-[#996909] overflow-hidden w-full">
      {/* ── Main Footer Grid ───────────────────────────────── */}
      <div className="site-container py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr] gap-8">
          {/* Brand & Blurb */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 space-y-4">
            <Link href="/" className="inline-block group">
              {/* 3D logo straight on black; a thin light outline keeps the dark "SHELTERS" readable */}
              <Image
                src="/images/affordable/amish-built-cabins.webp"
                alt="Amish Built Cabins"
                width={720}
                height={240}
                unoptimized
                className="h-auto w-[220px] brightness-0 invert object-contain transition-transform group-hover:scale-[1.02]"
              />
              <span className="block text-[9px] font-display font-semibold uppercase tracking-[0.12em] whitespace-nowrap text-slate-300 mt-1.5">
                {companyName}
              </span>
            </Link>
            <p className="leading-relaxed max-w-xs text-xs text-slate-200">
              {brandSettings?.footerText && !/blast|bunker|bomb|hardened/i.test(brandSettings.footerText) ? brandSettings.footerText : "Find a place to call your own. Explore affordable homes, compare thoughtful designs, and plan your next chapter with us."}
            </p>
            <div className="flex items-center gap-2">
              {dynamicSocials.map(({ label, icon: Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full bg-[#193953] border border-white/20 flex items-center justify-center text-white hover:bg-[#996909] hover:border-[#996909] hover:text-white transition-colors shadow-xs"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          {footerColumns.map((col: any) => (
            <div key={col.title} className="space-y-3">
              <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">
                {col.title}
              </h4>
              <ul className="space-y-2">
                {col.links.map((link: any) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-xs text-slate-200 hover:text-amber-300 transition-colors font-medium"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {footerLinks.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">Quick Links</h4>
              <ul className="space-y-2">
                {footerLinks.map((link: any, index: number) => (
                  <li key={`${link.label || "link"}-${index}`}>
                    {(() => {
                      const href: string = link.href || "/";
                      const cls = "text-xs text-slate-200 hover:text-amber-300 transition-colors font-medium";
                      return href.startsWith("/") && !href.startsWith("//") ? (
                        <Link href={href} className={cls}>
                          {link.label || "Link"}
                        </Link>
                      ) : (
                        <a href={href} className={cls}>
                          {link.label || "Link"}
                        </a>
                      );
                    })()}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Contact & Dispatch */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <h4 className="font-display font-bold text-white uppercase tracking-wider text-xs">
              Contact Us
            </h4>
            <div className="space-y-2.5 text-xs">
              <a
                href={toTelHref(phone)}
                className="flex items-center gap-2 text-white hover:text-amber-300 transition-colors font-semibold"
              >
                <Phone className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{phone}</span>
              </a>
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-2 text-slate-200 hover:text-amber-300 transition-colors"
              >
                <Mail className="w-4 h-4 text-amber-300 shrink-0" />
                <span>{email}</span>
              </a>
              <div className="flex items-center gap-2 text-slate-200">
                <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Mon – Sat: 8AM – 7PM EST</span>
              </div>
              {brandSettings?.address && (
                <div className="flex items-center gap-2 text-slate-200">
                  <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>{brandSettings.address}</span>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button asLink href={brandSettings?.ctaLink || "/quote"} size="sm" className="w-full text-center">
                {brandSettings?.ctaLabel || "Get an Itemized Quote"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Legal Bar ───────────────────────────────── */}
      <div className="border-t border-white/20">
        <div className="site-container py-5 flex justify-center text-xs text-slate-200">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11.5px]">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/shipping-delivery-policy" className="hover:text-white transition-colors">
              Shipping &amp; Delivery Policy
            </Link>
            <Link href="/refund-cancellation-policy" className="hover:text-white transition-colors">
              Refund &amp; Cancellation
            </Link>
            <Link href="/warranty" className="hover:text-white transition-colors">
              Lifetime Warranty
            </Link>
            <Link href="/accessibility" className="hover:text-white transition-colors">
              Accessibility
            </Link>
          </div>
        </div>
        <p className="text-center text-[11px] text-slate-300 pb-5">
          &copy; 2026 Amish Built Cabins. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
