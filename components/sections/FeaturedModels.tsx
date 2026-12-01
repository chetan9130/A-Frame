import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, Shield, ArrowRight, Award, Crown, Flame, Sparkles, TrendingUp } from "lucide-react";
import { ProductModel } from "@/data/products";
import { getBombShelterProducts } from "@/lib/productStore";
import { SectionHeading } from "@/components/ui/SectionHeading";

export async function FeaturedModels() {
  let modelsToDisplay: ProductModel[] = [];
  try {
    const dynamicProducts = await getBombShelterProducts(true);
    if (dynamicProducts && dynamicProducts.length > 0) {
      modelsToDisplay = [...dynamicProducts].sort(
        (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
      );
    }
  } catch (err) {
    console.warn("FeaturedModels error:", err);
  }
  const badgeStyles: Record<string, { className: string; icon: React.ReactNode }> = {
    green: { className: "bg-[#405641]", icon: <Award className="w-3 h-3" /> },
    gold: { className: "bg-[#795005]", icon: <Crown className="w-3 h-3" /> },
    blue: { className: "bg-[#28465d]", icon: <Flame className="w-3 h-3" /> },
    red: { className: "bg-[#996909]", icon: <Sparkles className="w-3 h-3" /> },
    purple: { className: "bg-[#655237]", icon: <TrendingUp className="w-3 h-3" /> },
  };

  if (modelsToDisplay.length === 0) {
    return null;
  }

  return (
    <section id="featured-models" className="bg-paper text-[#10263c] pb-7 sm:pb-8 lg:pb-9 overflow-hidden w-full">
      <div className="site-container">
        <SectionHeading
          title="Featured"
          highlight="Models"
          subtitle="Discover popular models, practical layouts, and a place to call your own."
          linkLabel="View All Models"
          linkHref="/models"
        />

        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 overflow-x-auto pb-3 sm:pb-0 scrollbar-none snap-x snap-mandatory -mx-3 px-3 sm:mx-0 sm:px-0">
          {modelsToDisplay.slice(0, 5).map((model) => {
            const badge = badgeStyles[model.badge.color] || badgeStyles.red;
            return (
              <div
                key={model.id}
                className="relative min-w-[230px] sm:min-w-0 flex flex-col rounded-lg overflow-hidden border border-[#e2e8f0] bg-white shadow-sm hover:shadow-xl hover:border-[#996909]/60 transition-all duration-300 snap-start group cursor-pointer"
              >
                {/* Image & Badge (Linked) */}
                <Link
                  href={`/models/${model.id}`}
                  className="relative z-20 block aspect-[4/3] w-full overflow-hidden bg-white border-b border-gray-100 p-2.5"
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    <Image
                      src={model.imageUrl}
                      alt={model.name}
                      fill
                      sizes="(max-width: 640px) 230px, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 210px"
                      className="object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <span
                    className={`absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] font-display font-bold tracking-wider uppercase text-white px-2 py-0.5 rounded shadow ${badge.className}`}
                  >
                    {badge.icon}
                    {model.badge.text}
                  </span>
                </Link>

                {/* Card Body */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-[18px] leading-snug text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2 min-h-[40px]">
                      <Link
                        href={`/models/${model.id}`}
                        className="after:absolute after:inset-0 after:z-10 focus:outline-none"
                      >
                        {model.name}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-[12px] text-[#4a5568]">
                      From{" "}
                      <span className="font-display font-bold text-lg text-[#996909] tracking-tight">
                        {model.price}
                      </span>
                    </p>

                    <div className="mt-2 space-y-1 text-[12px] text-[#334155]">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                        <span>{model.capacity}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                        <span>{model.specs}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2 relative z-20">
                    <Link
                      href={`/models/${model.id}`}
                      className="flex-1 inline-flex items-center justify-center py-2 px-2.5 rounded-md bg-gray-100 hover:bg-[#10263c] hover:text-white text-[#10263c] font-display font-semibold text-[13px] transition-colors"
                    >
                      <span>View Details</span>
                    </Link>
                    <Link
                      href={`/quote?model=${model.id}`}
                      className="inline-flex items-center justify-center py-2 px-3 rounded-md gold-finish font-display font-semibold text-[13px] transition-colors gap-1"
                    >
                      <span>Get Quote</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
