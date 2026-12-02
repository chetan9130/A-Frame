import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users, Shield } from "lucide-react";
import { ProductModel } from "@/data/products";

interface CuratedRow {
  id: string;
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  bgClass: string;
  items: ProductModel[];
}

export function CuratedCollections({
  budgetKits,
  sipHomes,
  steelBarndos,
}: {
  budgetKits: ProductModel[];
  sipHomes: ProductModel[];
  steelBarndos: ProductModel[];
}) {
  const rows: CuratedRow[] = [
    {
      id: "budget-kits",
      eyebrow: "Affordable Collection • Value-Engineered",
      title: "Budget",
      highlight: "House Kits",
      description:
        "High-value pre-cut and panelized house kits designed for fast assembly and everyday affordability.",
      ctaLabel: "Explore All Budget Kits",
      ctaHref: "/house-kits",
      bgClass: "bg-white border-b border-[#dce5ed]",
      items: budgetKits,
    },
    {
      id: "sip-homes",
      eyebrow: "High-Performance Envelopes • Energy-Efficient",
      title: "SIP Homes &",
      highlight: "Panelized Kits",
      description:
        "Engineered Structural Insulated Panel (SIP) home kits built for superior thermal efficiency and faster dry-in.",
      ctaLabel: "Explore All SIP Homes",
      ctaHref: "/models?q=SIP",
      bgClass: "bg-[#f7f5ef] border-b border-[#dce5ed]",
      items: sipHomes,
    },
    {
      id: "steel-barndo",
      eyebrow: "Heavy-Gauge Steel • Nationwide Delivery",
      title: "Steel House Kits &",
      highlight: "Barndominiums",
      description:
        "Cold-formed steel barndominiums and metal house kits engineered for strength, open spans, and lasting value.",
      ctaLabel: "Explore All Steel Kits",
      ctaHref: "/barndominiums",
      bgClass: "bg-white border-b border-[#dce5ed]",
      items: steelBarndos,
    },
  ];

  return (
    <>
      {rows.map((row) => {
        if (!row.items || row.items.length === 0) return null;
        return (
          <section key={row.id} className={`${row.bgClass} text-[#10263c] py-10 sm:py-14 w-full`}>
            <div className="site-container">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
                <div>
                  <span className="inline-block text-[11px] font-display font-bold uppercase tracking-[0.14em] text-[#795005] mb-1.5">
                    {row.eyebrow}
                  </span>
                  <h2 className="font-sans font-extrabold text-[26px] sm:text-[32px] lg:text-[36px] leading-tight tracking-tight text-[#075b94]">
                    {row.title} <span className="text-[#996909]">{row.highlight}</span>
                  </h2>
                  <p className="mt-1.5 text-sm text-[#4a5568] max-w-2xl">{row.description}</p>
                </div>

                <Link
                  href={row.ctaHref}
                  className="inline-flex items-center gap-1.5 shrink-0 px-4 py-2.5 rounded-lg bg-white border border-[#cbdbe6] hover:border-[#996909] hover:text-[#996909] text-[#075b94] font-display font-semibold text-xs sm:text-sm uppercase tracking-wider transition-colors self-start md:self-auto"
                >
                  <span>{row.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-5 gap-4 overflow-x-auto pb-3 sm:pb-0 scrollbar-none snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0">
                {row.items.slice(0, 5).map((model) => (
                  <div
                    key={`${row.id}-${model.id}`}
                    className="min-w-[235px] sm:min-w-0 flex flex-col rounded-lg overflow-hidden bg-white border border-[#dce5ed] shadow-sm hover:shadow-lg hover:border-[#996909]/60 transition-all snap-start group"
                  >
                    <Link
                      href={`/models/${model.id}`}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-white border-b border-gray-100 p-2.5 block"
                    >
                      <Image
                        src={model.imageUrl}
                        alt={model.name}
                        fill
                        sizes="(max-width: 640px) 235px, (max-width: 1024px) 50vw, 240px"
                        className="object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                      />
                    </Link>

                    <div className="p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display font-bold text-[15px] leading-snug text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2 min-h-[38px]">
                          <Link href={`/models/${model.id}`}>{model.name}</Link>
                        </h3>
                        <p className="mt-1.5 text-[12px] text-[#4a5568]">
                          From{" "}
                          <span className="font-display font-bold text-base text-[#996909]">
                            {model.price}
                          </span>
                        </p>
                        <div className="mt-2 space-y-1 text-[11px] text-[#4a5568]">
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

                      <div className="mt-3 flex items-center gap-2">
                        <Link
                          href={`/models/${model.id}`}
                          className="flex-1 inline-flex items-center justify-center py-1.5 px-2 rounded-md bg-gray-100 hover:bg-[#10263c] hover:text-white text-[#10263c] font-display font-semibold text-xs transition-colors"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/quote?model=${model.id}`}
                          className="inline-flex items-center justify-center py-1.5 px-2.5 rounded-md bg-[#996909] hover:bg-[#795005] text-white font-display font-semibold text-xs transition-colors"
                        >
                          Get Quote
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
