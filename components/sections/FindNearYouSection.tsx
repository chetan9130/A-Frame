"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapPin, Truck, ArrowRight, CheckCircle2 } from "lucide-react";

const POPULAR_STATES = [
  "Texas",
  "Florida",
  "California",
  "North Carolina",
  "Tennessee",
  "Georgia",
  "Ohio",
  "Michigan",
];

export function FindNearYouSection() {
  const router = useRouter();
  const [zip, setZip] = useState("");

  const handleZipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = zip.trim();
    router.push(clean ? `/models?location=${encodeURIComponent(clean)}` : "/delivery");
  };

  return (
    <section className="bg-white text-[#202b22] py-8 sm:py-12 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <div className="mb-6">
          <h2 className="font-sans font-extrabold text-[26px] sm:text-[32px] lg:text-[36px] leading-tight tracking-tight text-[#253d2b]">
            Find Homes <span className="text-[#47634a]">Near You</span>
          </h2>
          <p className="mt-1 text-sm sm:text-[15px] text-[#4a5568]">
            We deliver modular homes, prefab kits, and engineered structures nationwide across all 50 states.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: ZIP Search + Popular States */}
          <div className="lg:col-span-7 bg-[#f7f5ef] border border-[#dce5ed] rounded-xl p-5 sm:p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-[#253d2b] mb-3">
                <MapPin className="w-5 h-5 text-[#47634a]" />
                <h3 className="font-display font-bold text-xl">Search by ZIP Code</h3>
              </div>
              <form onSubmit={handleZipSubmit} className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  maxLength={60} aria-label="Delivery ZIP code or state"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="Enter your ZIP code or state..."
                  className="flex-1 h-11 rounded-lg bg-white border border-[#cfd8cd] px-4 text-sm text-[#202b22] placeholder:text-[#64748b] focus:outline-none focus:border-[#253d2b]"
                />
                <button
                  type="submit"
                  className="h-11 px-6 rounded-lg bg-[#47634a] hover:bg-[#425c44] text-white font-display font-semibold text-sm uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <span>Search</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>

            <div className="mt-5 pt-4 border-t border-[#dce5ed]">
              <p className="text-xs font-semibold text-[#526170] mb-2.5">Popular Delivery States:</p>
              <div className="flex flex-wrap gap-2">
                {POPULAR_STATES.map((state) => (
                  <Link
                    key={state}
                    href={`/models?location=${encodeURIComponent(state)}`}
                    className="px-3 py-1 rounded-full bg-white border border-[#cfd8cd] hover:border-[#47634a] hover:text-[#47634a] text-xs font-medium text-[#202b22] transition-colors"
                  >
                    {state}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Nationwide Delivery & Setup Card */}
          <div className="lg:col-span-5 bg-[#202b22] text-white rounded-xl p-5 sm:p-6 flex flex-col justify-between shadow-md">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-orange-300 mb-2">
                <Truck className="w-4 h-4" />
                <span>50-State Logistics Network</span>
              </div>
              <h3 className="font-display font-bold text-2xl leading-tight">
                Nationwide Delivery &amp; Setup
              </h3>
              <p className="mt-2 text-sm text-white/80 leading-relaxed">
                From factory floor to your prepared foundation, our logistics coordinators handle freight scheduling, site checks, and crane placement guidance.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-white/90">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#47634a] shrink-0" />
                  <span>Direct factory-to-site scheduling nationwide</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#47634a] shrink-0" />
                  <span>State-compliant engineered drawings &amp; permits support</span>
                </li>
              </ul>
            </div>

            <Link
              href="/delivery"
              className="mt-5 inline-flex items-center gap-2 text-sm font-display font-semibold uppercase tracking-wider text-orange-300 hover:text-white transition-colors w-fit"
            >
              <span>Learn More About Delivery</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
