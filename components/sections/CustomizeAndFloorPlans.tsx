import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ruler, BedDouble, Bath, Maximize2 } from "lucide-react";
import { FloorPlanItem } from "@/lib/floorPlansStore";

export function CustomizeAndFloorPlans({ floorPlans }: { floorPlans: FloorPlanItem[] }) {
  const featuredPlans = (floorPlans || []).slice(0, 3);

  return (
    <section className="bg-white text-[#10263c] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* 14. Customize Your Dream Home */}
          <div className="lg:col-span-5 relative min-h-[340px] rounded-xl overflow-hidden bg-[#10263c] shadow-md flex flex-col justify-end group">
            <Image
              src="/images/affordable/prefab.webp"
              alt="Custom affordable home layout and exterior"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#102d49]/95 via-[#102d49]/65 to-[#102d49]/20" />
            <div className="relative z-10 p-6 sm:p-8 text-white">
              <span className="inline-block text-[11px] font-display font-bold uppercase tracking-[0.14em] text-orange-300 mb-2">
                Tailored To Your Property
              </span>
              <h2 className="font-sans font-extrabold text-[26px] sm:text-[32px] leading-tight tracking-tight">
                Customize Your <span className="text-orange-300">Dream Home</span>
              </h2>
              <p className="mt-2.5 text-sm text-white/90 leading-relaxed max-w-md">
                Choose your layout, finishes, and features. Upload your own floor plan or modify any model to fit your lifestyle and budget.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href="/upload-floor-plan"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#996909] hover:bg-[#795005] text-white font-display font-semibold text-sm uppercase tracking-wider transition-colors shadow"
                >
                  <span>Start Customizing</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* 15. Floor Plans & House Plans */}
          <div className="lg:col-span-7 bg-[#f7f5ef] border border-[#dce5ed] rounded-xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold uppercase tracking-[0.14em] text-[#795005] mb-1">
                    <Ruler className="w-3.5 h-3.5" />
                    <span>Blueprint Library</span>
                  </span>
                  <h2 className="font-sans font-extrabold text-[24px] sm:text-[30px] leading-tight tracking-tight text-[#075b94]">
                    Floor Plans &amp; <span className="text-[#996909]">House Plans</span>
                  </h2>
                  <p className="mt-1 text-sm text-[#4a5568]">
                    Explore our collection of engineered home floor plans and downloadable layouts.
                  </p>
                </div>
                <Link
                  href="/floor-plans"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-display font-semibold uppercase tracking-wider text-[#075b94] hover:text-[#996909] shrink-0"
                >
                  <span>All Floor Plans ({floorPlans.length.toLocaleString("en-US")})</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {featuredPlans.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {featuredPlans.map((plan) => {
                    const planSlug = plan.slug || plan.id;
                    const thumb =
                      plan.imageUrl || plan.previewImage || plan.preview_image || "/images/affordable/hero.webp";
                    return (
                      <Link
                        key={plan.id}
                        href={`/floor-plans/${planSlug}`}
                        className="flex flex-col rounded-lg overflow-hidden bg-white border border-[#dce5ed] hover:border-[#996909] hover:shadow-md transition-all group"
                      >
                        <div className="relative aspect-[4/3] w-full bg-white border-b border-gray-100 overflow-hidden">
                          <Image
                            src={thumb}
                            alt={plan.title || plan.name}
                            fill
                            sizes="(max-width: 640px) 100vw, 220px"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <div className="p-3 flex-1 flex flex-col justify-between">
                          <div>
                            <h3 className="font-display font-bold text-[14px] text-[#10263c] group-hover:text-[#996909] line-clamp-1">
                              {plan.title || plan.name}
                            </h3>
                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-[#526170]">
                              {plan.bedrooms ? (
                                <span className="inline-flex items-center gap-1">
                                  <BedDouble className="w-3 h-3 text-[#996909]" />
                                  {plan.bedrooms} Bed
                                </span>
                              ) : null}
                              {plan.bathrooms ? (
                                <span className="inline-flex items-center gap-1">
                                  <Bath className="w-3 h-3 text-[#996909]" />
                                  {plan.bathrooms} Bath
                                </span>
                              ) : null}
                              {plan.sqft ? (
                                <span className="inline-flex items-center gap-1">
                                  <Maximize2 className="w-3 h-3 text-[#075b94]" />
                                  {plan.sqft.toLocaleString("en-US")} sq ft
                                </span>
                              ) : null}
                            </div>
                          </div>
                          <span className="mt-2.5 inline-flex items-center gap-1 text-xs font-display font-semibold text-[#075b94] group-hover:text-[#996909]">
                            View Plan <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 rounded-lg bg-white border border-[#dce5ed] text-center">
                  <p className="text-sm text-[#4a5568]">
                    Browse our full blueprint library or upload your own floor plan for a custom quote.
                  </p>
                  <Link
                    href="/floor-plans"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-display font-semibold uppercase tracking-wider text-[#996909]"
                  >
                    <span>Explore Floor Plans</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
