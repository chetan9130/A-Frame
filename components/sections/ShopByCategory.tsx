import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getBombShelterProducts } from "@/lib/productStore";

interface HomeCategoryCard {
  id: string;
  title: string;
  tagline: string;
  imageUrl: string;
  link: string;
  matchKeywords?: string[];
  preferDynamicImage?: boolean;
}

const ALL_HOME_CATEGORIES: HomeCategoryCard[] = [
  {
    id: "modular-homes",
    title: "Modular Homes",
    tagline: "High-quality homes built for real life.",
    imageUrl: "/images/affordable/hero.webp",
    link: "/modular-homes",
  },
  {
    id: "prefab-homes",
    title: "Prefab Homes",
    tagline: "Comfortable spaces for growing families.",
    imageUrl: "/images/affordable/prefab.webp",
    link: "/prefab-homes",
  },
  {
    id: "barndominiums",
    title: "Barndominiums",
    tagline: "Open-concept steel living & shop space.",
    imageUrl: "/images/cat-steel-framed-homes.png",
    link: "/barndominiums",
    matchKeywords: ["barndominium"],
    preferDynamicImage: true,
  },
  {
    id: "house-kits",
    title: "House Kits",
    tagline: "Your home. Your vision. Your way.",
    imageUrl: "/images/cat-steel-framed-homes.png",
    link: "/house-kits",
  },
  {
    id: "tiny-homes",
    title: "Tiny Homes",
    tagline: "Smart living with a smaller footprint.",
    imageUrl: "/images/affordable/tiny.webp",
    link: "/tiny-homes",
  },
  {
    id: "park-models",
    title: "Park Models",
    tagline: "Turnkey resort & vacation living.",
    imageUrl: "/images/affordable/tiny.webp",
    link: "/park-models",
    matchKeywords: ["park model"],
    preferDynamicImage: true,
  },
  {
    id: "cabins",
    title: "Cabins & Cottages",
    tagline: "Cozy retreats for weekends or everyday.",
    imageUrl: "/images/cat-cabins.png",
    link: "/cabins",
  },
  {
    id: "adus",
    title: "ADUs & Guest Homes",
    tagline: "A little more space. So many possibilities.",
    imageUrl: "/images/affordable/adu.webp",
    link: "/adus",
  },
  {
    id: "a-frame-homes",
    title: "A-Frames",
    tagline: "Iconic pitched roofs & mountain charm.",
    imageUrl: "/images/cat-cabins.png",
    link: "/a-frame-homes",
    matchKeywords: ["a-frame", "a frame"],
    preferDynamicImage: true,
  },
  {
    id: "commercial-modular-buildings",
    title: "Commercial",
    tagline: "Scalable offices, retail & work spaces.",
    imageUrl: "/images/cat-steel-framed-homes.png",
    link: "/commercial-modular-buildings",
    matchKeywords: ["commercial"],
    preferDynamicImage: true,
  },
  {
    id: "modular-cabins",
    title: "Modular Cabins",
    tagline: "Precision-built timber & steel cabins.",
    imageUrl: "/images/affordable/cabin-hero.webp",
    link: "/modular-cabins",
    matchKeywords: ["modular cabin", "cabin"],
    preferDynamicImage: true,
  },
  {
    id: "bomb-shelters",
    title: "Bomb Shelters",
    tagline: "Hardened underground family protection.",
    imageUrl: "/images/cat-bomb-shelters.png",
    link: "/bomb-shelters",
  },
];

export async function ShopByCategory() {
  let categories = ALL_HOME_CATEGORIES;

  try {
    const products = await getBombShelterProducts(true);
    if (Array.isArray(products) && products.length > 0) {
      categories = ALL_HOME_CATEGORIES.map((cat) => {
        if (!cat.preferDynamicImage || !cat.matchKeywords?.length) return cat;
        const match = products.find((p) => {
          const hay = `${p.category || ""} ${p.name || ""}`.toLowerCase();
          return (
            cat.matchKeywords!.some((kw) => hay.includes(kw)) &&
            Boolean(p.primaryImageUrl || p.imageUrl)
          );
        });
        const dynamicImg = match?.primaryImageUrl || match?.imageUrl;
        return dynamicImg ? { ...cat, imageUrl: dynamicImg } : cat;
      });
    }
  } catch (err) {
    console.warn("ShopByCategory dynamic image lookup failed, using fallbacks:", err);
  }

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

        {/* All 12 Category Cards (2-col mobile, 3-col sm, 4-col md, 6x2 grid on desktop) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 lg:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={cat.link}
              className="flex flex-col rounded-lg overflow-hidden bg-white border border-slate-200 shadow-sm hover:shadow-2xl hover:ring-2 hover:ring-[#996909] transition-all duration-300 group"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#f4f8fb]">
                <Image
                  src={cat.imageUrl}
                  alt={cat.title}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 200px"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              <div className="bg-[#10263c] flex-1 flex flex-col items-center text-center px-3 pt-3 pb-4">
                <h3 className="font-display font-bold text-[17px] lg:text-[18px] tracking-tight text-white leading-tight">
                  {cat.title}
                </h3>
                <p className="mt-1 text-[12.5px] lg:text-[13px] text-slate-200 leading-snug min-h-[32px]">
                  {cat.tagline}
                </p>
                <span className="mt-auto pt-3 w-full">
                  <span className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-md gold-finish font-display font-semibold text-[14px] transition-colors">
                    Shop Now
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
