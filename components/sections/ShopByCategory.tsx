import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { SectionHeading } from "@/components/ui/SectionHeading";

// Home tiles use existing routes. The original specialty links remain below.
const HOME_CATEGORIES = [
  { id: "modular", title: "Modular Homes", tagline: "High-quality homes built for real life.", imageUrl: "/images/affordable/hero.webp", link: "/modular-homes" },
  { id: "tiny", title: "Tiny Homes", tagline: "Smart living with a smaller footprint.", imageUrl: "/images/affordable/tiny.webp", link: "/tiny-homes" },
  { id: "prefab", title: "Prefab Homes", tagline: "Comfortable spaces for growing families.", imageUrl: "/images/affordable/prefab.webp", link: "/prefab-homes" },
  { id: "kits", title: "House Kits", tagline: "Your home. Your vision. Your way.", imageUrl: "/images/cat-steel-framed-homes.png", link: "/house-kits" },
  { id: "cabins", title: "Cabins & Cottages", tagline: "Cozy retreats for weekends or everyday.", imageUrl: "/images/cat-cabins.png", link: "/cabins" },
  { id: "adus", title: "ADUs & Guest Homes", tagline: "A little more space. So many possibilities.", imageUrl: "/images/affordable/adu.webp", link: "/adus" },
];

export function ShopByCategory() {
  return (
    <section className="bg-paper text-[#10263c] py-9 sm:py-10 lg:py-12 overflow-hidden w-full">
      <div className="site-container">
        <SectionHeading
          title="Shop by"
          highlight="Category"
          subtitle="Explore our collection of homes, cabins, and shelters for every way of living."
          linkLabel="View All Categories"
          linkHref="/models"
        />

        {/* 6 Category Cards (horizontal rail on mobile, single row on desktop) */}
        <div className="flex sm:grid sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4 overflow-x-auto pb-3 sm:pb-0 scrollbar-none snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0">
          {HOME_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.link}
              className="min-w-[200px] sm:min-w-0 flex flex-col rounded-lg overflow-hidden bg-white border border-slate-200 shadow-sm hover:shadow-2xl hover:ring-2 hover:ring-[#996909] transition-all duration-300 snap-start group"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <Image
                  src={cat.imageUrl}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 640px) 200px, (max-width: 1024px) 33vw, 200px"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />

              </div>

              <div className="bg-[#10263c] flex-1 flex flex-col items-center text-center px-3 pt-3 pb-4">
                <h3 className="font-display font-bold text-[18px] tracking-tight text-white">
                  {cat.title}
                </h3>
                <p className="mt-1 text-[13px] text-slate-200 leading-snug min-h-[32px]">
                  {cat.tagline}
                </p>
                <span className="mt-3 inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-md gold-finish font-display font-semibold text-[14px] transition-colors">
                  Shop Now
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <details className="mt-5 text-sm text-slate-600">
          <summary className="cursor-pointer w-fit font-semibold text-[#102d49]">Explore more specialty homes & shelters</summary>
          <div className="flex flex-wrap gap-x-6 gap-y-3 pt-4">
            {CATEGORIES.map((cat) => <Link key={cat.id} href={cat.link} className="underline underline-offset-4 hover:text-[#996909]">{cat.title}</Link>)}
          </div>
        </details>
      </div>
    </section>
  );
}
