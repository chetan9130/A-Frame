"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, Shield, ArrowRight, Award, Crown, Flame, Sparkles, TrendingUp } from "lucide-react";
import { ProductModel } from "@/data/products";

type ModelCard = Pick<ProductModel, "id" | "name" | "price" | "badge" | "category" | "specs" | "capacity" | "imageUrl">;

const FILTER_TABS = [
  "All Homes",
  "Modular Homes",
  "Prefab Homes",
  "Barndominiums",
  "Cabins",
  "Budget House Kits",
  "SIP Homes",
  "Steel House Kits",
  "Tiny Homes",
  "ADUs",
  "A-Frames",
];

const SHELTER_PATTERN =
  /(bunker|bomb\s*shelter|bombshelter|fallout|storm\s*shelter|safe\s*room|blast\s*shelter)/i;

function isShelter(m: ModelCard): boolean {
  return SHELTER_PATTERN.test(`${m.id || ""} ${m.category || ""} ${m.name || ""} ${m.specs || ""}`);
}

const badgeStyles: Record<string, { className: string; icon: React.ReactNode }> = {
  green: { className: "bg-[#16a34a]", icon: <Award className="w-3 h-3" /> },
  gold: { className: "bg-[#425c44]", icon: <Crown className="w-3 h-3" /> },
  blue: { className: "bg-[#2563eb]", icon: <Flame className="w-3 h-3" /> },
  red: { className: "bg-[#47634a]", icon: <Sparkles className="w-3 h-3" /> },
  purple: { className: "bg-[#7c3aed]", icon: <TrendingUp className="w-3 h-3" /> },
};

function matchesTab(m: ModelCard, tab: string): boolean {
  const cat = (m.category || "").toLowerCase();
  const hay = `${m.category || ""} ${m.name || ""}`.toLowerCase();
  if (tab === "Bomb Shelters") return isShelter(m);
  if (isShelter(m)) return false;
  if (tab === "Budget House Kits") return cat === "house kits" || hay.includes("house kit");
  if (tab === "SIP Homes") return /\bsip\b|panelized/.test(hay);
  if (tab === "Steel House Kits") return hay.includes("steel") || hay.includes("metal house kit");
  const needle = tab.toLowerCase().replace(/s$/, "");
  return hay.includes(needle);
}

export function HomesAvailableClient({
  models,
  defaultModels,
}: {
  models: ModelCard[];
  defaultModels?: ModelCard[];
}) {
  const [activeTab, setActiveTab] = useState("All Homes");

  const availableTabs = useMemo(() => {
    return FILTER_TABS.filter((tab) => {
      if (tab === "All Homes") return true;
      return models.some((m) => matchesTab(m, tab));
    });
  }, [models]);

  const filtered = useMemo(() => {
    if (activeTab === "All Homes") {
      if (defaultModels && defaultModels.length > 0) return defaultModels.slice(0, 10);
      const residential = models.filter((m) => !isShelter(m));
      return (residential.length > 0 ? residential : models).slice(0, 10);
    }
    return models.filter((m) => matchesTab(m, activeTab)).slice(0, 10);
  }, [models, defaultModels, activeTab]);

  return (
    <>
      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 scrollbar-none">
        {availableTabs.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 px-4 py-2 rounded-full text-xs sm:text-[13px] font-display font-semibold tracking-wide transition-colors cursor-pointer border ${
                isActive
                  ? "bg-[#253d2b] text-white border-[#253d2b] shadow-sm"
                  : "bg-white text-[#202b22] border-[#dce5ed] hover:border-[#47634a] hover:text-[#47634a]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* 5-column / 2-row Grid */}
      <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {filtered.map((model) => {
          const badge = badgeStyles[model.badge?.color || "red"] || badgeStyles.red;
          return (
            <div
              key={model.id}
              className="relative flex flex-col rounded-lg overflow-hidden border border-[#dce5ed] bg-white shadow-sm hover:shadow-xl hover:border-[#47634a]/60 transition-all duration-300 group"
            >
              <Link
                href={`/models/${model.id}`}
                className="relative z-20 block aspect-[4/3] w-full overflow-hidden bg-white border-b border-gray-100 p-2.5"
              >
                <div className="relative w-full h-full flex items-center justify-center">
                  <Image
                    src={model.imageUrl}
                    alt={model.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
                    className="object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                {model.badge?.text && (
                  <span
                    className={`absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] font-display font-bold tracking-wider uppercase text-white px-2 py-0.5 rounded shadow ${badge.className}`}
                  >
                    {badge.icon}
                    {model.badge.text}
                  </span>
                )}
              </Link>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-[16px] leading-snug text-[#202b22] group-hover:text-[#47634a] transition-colors line-clamp-2 min-h-[40px]">
                    <Link
                      href={`/models/${model.id}`}
                      className="after:absolute after:inset-0 after:z-10 focus:outline-none"
                    >
                      {model.name}
                    </Link>
                  </h3>
                  <p className="mt-1.5 text-[12px] text-[#4a5568]">
                    From{" "}
                    <span className="font-display font-bold text-lg text-[#47634a] tracking-tight">
                      {model.price}
                    </span>
                  </p>

                  <div className="mt-2 space-y-1 text-[12px] text-[#334155]">
                    {model.capacity && (
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                        <span className="truncate">{model.capacity}</span>
                      </div>
                    )}
                    {model.specs && (
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                        <span className="truncate">{model.specs}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 relative z-20">
                  <Link
                    href={`/models/${model.id}`}
                    className="flex-1 inline-flex items-center justify-center py-2 px-2.5 rounded-md bg-gray-100 hover:bg-[#202b22] hover:text-white text-[#202b22] font-display font-semibold text-[13px] transition-colors"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`/quote?model=${model.id}`}
                    className="inline-flex items-center justify-center py-2 px-3 rounded-md bg-[#47634a] hover:bg-[#425c44] text-white font-display font-semibold text-[13px] transition-colors gap-1"
                  >
                    <span>Quote</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
