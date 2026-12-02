"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

const HOME_TYPES = [
  { label: "All Types", href: "/models", value: "" },
  { label: "Budget House Kits / Amish Built Cabins", href: "/house-kits", value: "House Kits" },
  { label: "Modular Homes", href: "/modular-homes", value: "Modular Homes" },
  { label: "Prefab Homes", href: "/prefab-homes", value: "Prefab Homes" },
  { label: "Barndominiums", href: "/barndominiums", value: "Barndominiums" },
  { label: "SIP Homes", href: "/models?q=SIP", value: "SIP" },
  { label: "Steel House Kits", href: "/models?q=Steel", value: "Steel" },
  { label: "Tiny Homes", href: "/tiny-homes", value: "Tiny Homes" },
  { label: "Park Models", href: "/park-models", value: "Park Models" },
  { label: "Cabins", href: "/cabins", value: "Cabins" },
  { label: "ADUs & Granny Pods", href: "/adus", value: "ADUs & Granny Pods" },
  { label: "A-Frames", href: "/a-frame-homes", value: "A-Frames" },
  { label: "Commercial", href: "/commercial-modular-buildings", value: "Commercial Modular Buildings" },
  { label: "Bomb Shelters", href: "/bomb-shelters", value: "Bomb Shelters" },
];

const QUICK_FILTERS = [
  { label: "Budget House Kits", href: "/house-kits" },
  { label: "Under $75K", href: "/modular-homes-under-100k" },
  { label: "Modular Homes", href: "/modular-homes" },
  { label: "Prefab Homes", href: "/prefab-homes" },
  { label: "Barndominiums", href: "/barndominiums" },
  { label: "SIP Homes", href: "/models?q=SIP" },
  { label: "Cabins", href: "/cabins" },
];

export function HomeSearchBar() {
  const router = useRouter();
  const [homeType, setHomeType] = useState("");
  const [budget, setBudget] = useState("");
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = HOME_TYPES.find((t) => t.value === homeType);
    if (matched && homeType && !budget && !bedrooms && !bathrooms) {
      router.push(matched.href);
      return;
    }
    const params = new URLSearchParams();
    if (homeType) params.set("category", homeType);
    const terms = [bedrooms, bathrooms, budget].filter(Boolean).join(" ");
    if (terms) params.set("q", terms);
    const qs = params.toString();
    router.push(qs ? `/models?${qs}` : "/models");
  };

  return (
    <section className="bg-white text-[#10263c] py-8 sm:py-11 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <div className="text-center max-w-2xl mx-auto mb-6">
          <h2 className="font-sans font-extrabold text-[26px] sm:text-[32px] lg:text-[36px] leading-tight tracking-tight text-[#075b94]">
            Find Your Perfect <span className="text-[#996909]">Affordable Home</span>
          </h2>
          <p className="mt-1.5 text-sm sm:text-[15px] text-[#4a5568]">
            Search budget-friendly house kits, low-cost modular homes, floor plans, and turnkey models nationwide.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-[#f7f5ef] border border-[#dce5ed] rounded-xl p-3 sm:p-4 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <label className="flex flex-col gap-1 text-left">
              <span className="text-[11px] font-display font-semibold uppercase tracking-wider text-[#526170] flex items-center gap-1">
                <SlidersHorizontal className="w-3 h-3 text-[#996909]" />
                Home Type
              </span>
              <select
                value={homeType}
                onChange={(e) => setHomeType(e.target.value)}
                className="w-full h-11 rounded-lg bg-white border border-[#cbdbe6] px-3 text-sm font-medium text-[#10263c] focus:outline-none focus:border-[#075b94]"
              >
                {HOME_TYPES.map((t) => (
                  <option key={t.label} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-left">
              <span className="text-[11px] font-display font-semibold uppercase tracking-wider text-[#526170]">
                Budget
              </span>
              <select
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full h-11 rounded-lg bg-white border border-[#cbdbe6] px-3 text-sm font-medium text-[#10263c] focus:outline-none focus:border-[#075b94]"
              >
                <option value="">Any Budget</option>
                <option value="under-75k">Under $75K</option>
                <option value="75k-150k">$75K – $150K</option>
                <option value="150k-250k">$150K – $250K</option>
                <option value="250k-plus">$250K+</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-left">
              <span className="text-[11px] font-display font-semibold uppercase tracking-wider text-[#526170]">
                Bedrooms
              </span>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full h-11 rounded-lg bg-white border border-[#cbdbe6] px-3 text-sm font-medium text-[#10263c] focus:outline-none focus:border-[#075b94]"
              >
                <option value="">Any Beds</option>
                <option value="1 bed">1+ Bedroom</option>
                <option value="2 bed">2+ Bedrooms</option>
                <option value="3 bed">3+ Bedrooms</option>
                <option value="4 bed">4+ Bedrooms</option>
              </select>
            </label>

            <label className="flex flex-col gap-1 text-left">
              <span className="text-[11px] font-display font-semibold uppercase tracking-wider text-[#526170]">
                Bathrooms
              </span>
              <select
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full h-11 rounded-lg bg-white border border-[#cbdbe6] px-3 text-sm font-medium text-[#10263c] focus:outline-none focus:border-[#075b94]"
              >
                <option value="">Any Baths</option>
                <option value="1 bath">1+ Bath</option>
                <option value="2 bath">2+ Baths</option>
                <option value="3 bath">3+ Baths</option>
              </select>
            </label>

            <button
              type="submit"
              className="h-11 w-full rounded-lg bg-[#996909] hover:bg-[#795005] text-white font-display font-semibold text-sm uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search Homes</span>
            </button>
          </div>

          <div className="mt-3.5 pt-3 border-t border-[#dce5ed] flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#526170] mr-1">Popular:</span>
            {QUICK_FILTERS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="px-3 py-1 rounded-full bg-white border border-[#cbdbe6] hover:border-[#996909] hover:text-[#996909] text-xs font-medium text-[#10263c] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </form>
      </div>
    </section>
  );
}
