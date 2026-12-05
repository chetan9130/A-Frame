import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function BudgetSection({
  budgetCounts,
}: {
  budgetCounts: { under75: number; mid: number; upper: number; premium: number };
}) {
  const tiers = [
    {
      label: "Under $75K",
      subtitle: "Affordable Options",
      count: budgetCounts.under75,
      imageUrl: "/images/affordable/tiny.webp",
      href: "/models?budget=under75",
    },
    {
      label: "$75K – $150K",
      subtitle: "Great Value Homes",
      count: budgetCounts.mid,
      imageUrl: "/images/affordable/prefab.webp",
      href: "/models?budget=mid",
    },
    {
      label: "$150K – $250K",
      subtitle: "Most Popular",
      count: budgetCounts.upper,
      imageUrl: "/images/affordable/hero.webp",
      href: "/models?budget=upper",
    },
    {
      label: "$250K+",
      subtitle: "Premium & Custom Homes",
      count: budgetCounts.premium,
      imageUrl: "/images/cat-steel-framed-homes.png",
      href: "/models?budget=premium",
    },
  ];

  return (
    <section className="bg-white text-[#202b22] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <SectionHeading
          title="Find a Home in"
          highlight="Your Budget"
          subtitle="Explore A-frame homes, modular homes, and building kits matched to your target price range."
          linkLabel="Explore All Price Ranges"
          linkHref="/pricing"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {tiers.map((tier) => (
            <Link
              key={tier.label}
              href={tier.href}
              className="relative aspect-[4/3] rounded-xl overflow-hidden group shadow-sm hover:shadow-xl transition-all border border-[#dce5ed]"
            >
              <Image
                src={tier.imageUrl}
                alt={tier.label}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#253d2b]/95 via-[#253d2b]/45 to-transparent" />
              <div className="absolute top-3 left-3">
                <span className="inline-block px-2.5 py-1 rounded-full bg-[#47634a] text-white font-display font-bold text-[11px] uppercase tracking-wider shadow">
                  {tier.count.toLocaleString("en-US")} {tier.count === 1 ? "Model" : "Models"}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-white flex items-end justify-between gap-2">
                <div>
                  <h3 className="font-display font-bold text-2xl leading-none">{tier.label}</h3>
                  <p className="mt-1 text-xs text-white/85">{tier.subtitle}</p>
                </div>
                <span className="w-8 h-8 rounded-full bg-white/15 group-hover:bg-[#47634a] flex items-center justify-center transition-colors shrink-0">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
