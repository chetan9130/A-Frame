import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame, Users, Shield } from "lucide-react";
import { ProductModel } from "@/data/products";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function TrendingHomesSection({ models }: { models: ProductModel[] }) {
  if (!models || models.length === 0) return null;

  const trending = models.slice(0, 10);

  return (
    <section className="bg-[#f7f5ef] text-[#202b22] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <SectionHeading
          title="Trending"
          highlight="Homes"
          subtitle="Popular modular homes, cabins, and turnkey models customers are exploring right now."
          linkLabel="View Trending Homes"
          linkHref="/models"
        />

        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {trending.map((model) => (
            <div
              key={`trending-${model.id}`}
              className="flex flex-col rounded-lg overflow-hidden bg-white border border-[#dce5ed] shadow-sm hover:shadow-xl hover:border-[#47634a]/60 transition-all group"
            >
              <Link
                href={`/models/${model.id}`}
                className="relative aspect-[4/3] w-full overflow-hidden bg-white border-b border-gray-100 p-2.5 block"
              >
                <Image
                  src={model.imageUrl}
                  alt={model.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 240px"
                  className="object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 text-[10px] font-display font-bold uppercase tracking-wider bg-[#202b22] text-white px-2 py-0.5 rounded">
                  <Flame className="w-3 h-3 text-[#47634a]" />
                  Trending
                </span>
              </Link>

              <div className="p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-bold text-[15px] leading-snug text-[#202b22] group-hover:text-[#47634a] transition-colors line-clamp-2 min-h-[38px]">
                    <Link href={`/models/${model.id}`}>{model.name}</Link>
                  </h3>
                  <p className="mt-1.5 text-[12px] text-[#4a5568]">
                    From{" "}
                    <span className="font-display font-bold text-base text-[#47634a]">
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
                    className="flex-1 inline-flex items-center justify-center py-1.5 px-2 rounded-md bg-gray-100 hover:bg-[#202b22] hover:text-white text-[#202b22] font-display font-semibold text-xs transition-colors"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`/quote?model=${model.id}`}
                    className="inline-flex items-center justify-center py-1.5 px-2.5 rounded-md bg-[#47634a] hover:bg-[#425c44] text-white font-display font-semibold text-xs transition-colors gap-1"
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
