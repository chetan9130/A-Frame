import React from "react";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

export function FinalCtaBanner() {
  return (
    <section className="bg-[#f7f5ef] py-10 sm:py-14 w-full">
      <div className="site-container">
        <div className="bg-[#202b22] text-white rounded-2xl px-6 py-10 sm:px-10 sm:py-12 text-center shadow-lg border border-[#253d2b]/40">
          <h2 className="font-sans font-extrabold text-[28px] sm:text-[36px] lg:text-[42px] leading-tight tracking-tight">
            Ready to Build Your <span className="text-orange-300">Dream Home?</span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-white/85 max-w-xl mx-auto">
            Get transparent pricing, floor plan recommendations, and nationwide delivery estimates from our home specialists.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/quote"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#47634a] hover:bg-[#425c44] text-white font-display font-semibold text-base uppercase tracking-wider transition-colors shadow-md"
            >
              <span>Get a Quote</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/models"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white text-[#253d2b] hover:bg-[#eff3ed] font-display font-semibold text-base uppercase tracking-wider transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>Browse All Models</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
