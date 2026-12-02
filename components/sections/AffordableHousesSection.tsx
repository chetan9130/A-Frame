import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Users, Shield, ArrowRight, Sparkles } from "lucide-react";
import { ProductModel } from "@/data/products";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function AffordableHousesSection({
  models,
  totalAffordableCount,
}: {
  models: ProductModel[];
  totalAffordableCount: number;
}) {
  if (!models || models.length === 0) return null;

  return (
    <section
      id="affordable-houses"
      className="bg-white text-[#10263c] py-10 sm:py-14 border-b border-[#dce5ed] overflow-hidden w-full"
    >
      <div className="site-container">
        <SectionHeading
          title="Amish Built Cabins"
          highlight="Available Right Now"
          subtitle="Budget-friendly house kits, low-cost modular residences, and value-engineered homes ready for nationwide delivery."
          linkLabel={
            totalAffordableCount > 0
              ? `View All Amish Built Cabins (${totalAffordableCount.toLocaleString("en-US")})`
              : "View All Amish Built Cabins"
          }
          linkHref="/house-kits"
        />

        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {models.slice(0, 10).map((model) => (
            <div
              key={`affordable-${model.id}`}
              className="relative flex flex-col rounded-lg overflow-hidden border border-[#dce5ed] bg-white shadow-sm hover:shadow-xl hover:border-[#996909]/60 transition-all duration-300 group"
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
                <span className="absolute top-2 right-2 inline-flex items-center gap-1 text-[10px] font-display font-bold tracking-wider uppercase text-white px-2 py-0.5 rounded shadow bg-[#996909]">
                  <Sparkles className="w-3 h-3" />
                  {model.badge?.text || "Affordable"}
                </span>
              </Link>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-[16px] leading-snug text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2 min-h-[40px]">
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
                    className="flex-1 inline-flex items-center justify-center py-2 px-2.5 rounded-md bg-gray-100 hover:bg-[#10263c] hover:text-white text-[#10263c] font-display font-semibold text-[13px] transition-colors"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`/quote?model=${model.id}`}
                    className="inline-flex items-center justify-center py-2 px-3 rounded-md bg-[#996909] hover:bg-[#795005] text-white font-display font-semibold text-[13px] transition-colors gap-1"
                  >
                    <span>Quote</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
