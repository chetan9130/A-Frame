import React from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { TESTIMONIALS } from "@/data/testimonials";
import { getBombShelterReviews } from "@/lib/reviewsStore";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { brandText } from "@/config/brand";

const LEGACY_BUNKER_REVIEW_RE = /bomb\s*shelter|bunker|\bnbc\b|storm vault|underground steel shelter|excavation|blast/i;

export async function Testimonials({ fullReviews = false }: { fullReviews?: boolean } = {}) {
  let reviewsToDisplay = TESTIMONIALS;
  try {
    const dynamicReviews = await getBombShelterReviews(true);
    const cleanReviews = (dynamicReviews || [])
      .filter((r) => !LEGACY_BUNKER_REVIEW_RE.test(`${r.review_text || ""} ${r.project_title || ""}`))
      .map((r) => ({
        id: r.id,
        name: r.customer_name,
        roleOrContext: brandText(r.project_title || "Homeowner"),
        location: r.location || "USA",
        quote: brandText(r.review_text || ""),
        rating: r.rating || 5,
        avatarUrl: r.image_url || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      }));
    if (cleanReviews.length >= (fullReviews ? 1 : 3)) {
      reviewsToDisplay = cleanReviews;
    }
  } catch (err) {
    console.warn("Testimonials fallback:", err);
  }

  return (
    <section id="testimonials" className="bg-paper text-[#202b22] py-10 sm:py-14 lg:py-16 overflow-hidden w-full">
      <div className="site-container">
        <SectionHeading
          title="Real Customers."
          highlight="Real Peace of Mind."
          subtitle="Stories from families, homeowners, and businesses across America."
          linkLabel={fullReviews ? undefined : "View All Reviews"}
          linkHref="/plans/reviews"
        />

        <div className="relative">
          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviewsToDisplay.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 p-5 rounded-[14px] bg-[#ffffff] border border-gray-200 shadow-sm hover:border-[#47634a]/60 hover:shadow-md transition-all"
              >
                <div className="relative w-16 h-16 rounded-full overflow-hidden shrink-0 ring-2 ring-gray-100 shadow-sm">
                  <Image src={item.avatarUrl} alt={item.name} fill sizes="64px" className="object-cover" />
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-0.5 mb-2">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#f59e0b] text-[#f59e0b]" />
                    ))}
                  </div>
                  <p className={`text-[13px] text-[#1e293b] leading-relaxed italic ${fullReviews ? "" : "line-clamp-4"}`}>
                    &ldquo;{item.quote}&rdquo;
                  </p>
                  <p className="mt-3 text-[12px] text-[#64748b]">
                    <span className="font-display font-bold text-[#202b22] text-sm mr-2">{item.name}</span>
                    {item.roleOrContext}, {item.location}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
