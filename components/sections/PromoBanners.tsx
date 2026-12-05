import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const BANNERS = [
  {
    title: "Luxury Interiors",
    copy: ["Premium finishes and", "comfort for everyday living."],
    cta: "Explore Interior Options",
    imageUrl: "/images/cat-luxury-bunkers.png",
    alt: "Luxury underground bunker living room",
  },
  {
    title: "Steel Framed Homes",
    copy: ["Modern. Strong. Affordable.", "Built for the future."],
    cta: "Explore Steel Homes",
    imageUrl: "/images/cat-steel-framed-homes.png",
    alt: "Modern steel framed home at dusk",
  },
];

export function PromoBanners() {
  return (
    <section className="bg-paper py-4 sm:py-5 overflow-hidden w-full">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {BANNERS.map((banner) => (
            <Link
              key={banner.title}
              href="#featured-models"
              className="relative min-h-[225px] sm:min-h-[240px] rounded-xl overflow-hidden flex items-center justify-end group shadow-md hover:shadow-xl transition-shadow"
            >
              <Image
                src={banner.imageUrl}
                alt={banner.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-[#0a2139] via-[#253d2b]/75 to-transparent" />

              <div className="relative z-10 w-full sm:w-auto max-w-[270px] px-5 sm:px-6 py-7">
                <h3 className="font-serif font-bold uppercase text-3xl sm:text-[32px] text-white tracking-tight leading-none">
                  {banner.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base text-[#e2e8f0] leading-snug">
                  {banner.copy[0]}
                  <br />
                  {banner.copy[1]}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 px-5 py-3 rounded-md gold-finish font-display font-semibold uppercase tracking-wider text-xs sm:text-sm transition-colors shadow-redGlow">
                  {banner.cta}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
