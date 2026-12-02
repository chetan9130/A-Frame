import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Truck,
  HardHat,
  Compass,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Anchor,
  FileCheck2,
} from "lucide-react";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Nationwide Delivery & Crane Setting | Amish Built Cabins",
  description:
    "Complete guide to nationwide Amish Built Cabins and modular home delivery, site preparation, foundation readiness, and professional crane setting.",
};

export default function DeliveryPage() {
  const steps = [
    {
      step: "01",
      title: "Site & Access Assessment",
      desc: "Prior to delivery, our team reviews your property access, driveway width, overhead clearances, and utility layout to ensure smooth freight arrival.",
    },
    {
      step: "02",
      title: "Foundation & Site Preparation",
      desc: "Your site is prepared with a level compacted gravel pad, concrete slab, crawlspace, or basement foundation built to match your home's engineering specs.",
    },
    {
      step: "03",
      title: "Nationwide Heavy Freight Transit",
      desc: "Your cabin or modular home ships on specialized trailers with DOT oversized transport permits. Direct factory dispatch reaches rural and suburban properties across the US.",
    },
    {
      step: "04",
      title: "Precision Crane Rigging & Setting",
      desc: "A licensed setting crew positions and levels your cabin or modular sections onto the prepared foundation with precision alignment and weather-tight sealing.",
    },
    {
      step: "05",
      title: "Utility Hookups & Exterior Finish",
      desc: "Local licensed trades connect water, sewer/septic, and electrical service while exterior siding seams, porches, and trim are completed.",
    },
    {
      step: "06",
      title: "Final Inspection & Walkthrough",
      desc: "Every door, window, roof seal, and interior finish is inspected so your Amish Built Cabin or modular home is move-in ready.",
    },
  ];

  const siteChecklist = [
    "Minimum 12-foot wide ingress pathway for delivery trailer",
    "Overhead clearance clear of low power lines and overhanging tree limbs (14ft min)",
    "Foundation contractor lined up or coordinated prior to scheduled delivery",
    "Local 811 utility mark-outs completed prior to any site work",
    "Level crane staging area within 40 feet of the foundation pad",
    "Compacted gravel pad or poured concrete foundation cured and ready",
  ];

  return (
    <>
      <SubPageHeader
        badge="LOGISTICS & DELIVERY"
        title="NATIONWIDE DELIVERY &"
        highlight="CRANE SETTING"
        description="From heavy-haul highway permits to precision crane placement on your foundation, our nationwide logistics network makes delivery seamless."
        breadcrumbs={[{ label: "Delivery & Crane Setting" }]}
      />

      <section className="bg-paper text-[#10263c] py-16">
        <div className="site-container">
          {/* Overview Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[#996909] text-xs font-display font-bold uppercase tracking-wider mb-2">
                <span>SEAMLESS NATIONWIDE DELIVERY</span>
              </div>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-[#10263c]">
                Engineered for Direct Property Delivery Across America
              </h2>
              <p className="mt-4 text-gray-700 leading-relaxed text-sm sm:text-base">
                Delivering and setting a factory-crafted Amish Built Cabin or modular home requires careful logistical coordination. Amish Built Cabins coordinates the full journey — freight transit, DOT oversized transport permits, crane staging, and on-site placement.
              </p>
              <p className="mt-3 text-gray-700 leading-relaxed text-sm sm:text-base">
                Whether you are installing on an urban residential lot, rural homestead, or isolated mountain ridge, our certified logistics network reaches all 50 states with zero guesswork.
              </p>

              <div className="mt-6 flex flex-wrap gap-4">
                <Button asLink href="/quote" size="md">
                  <span>Calculate Delivery Cost</span>
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
                <Button asLink href="/contact" variant="outline" size="md">
                  <span>Inquire About Your Site</span>
                </Button>
              </div>
            </div>

            <div className="p-8 rounded-xl bg-[#091e33] text-white border border-[#cbdbe6] relative overflow-hidden">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded bg-[#996909]/20 text-[#ecc05c] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg uppercase tracking-wide">
                    Logistical Guarantee
                  </h3>
                  <div className="text-xs text-gray-400">Insured Heavy-Haul Transit</div>
                </div>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-gray-300">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#996909] shrink-0 mt-0.5" />
                  <span>Full-value transit insurance on all shelter models from factory to hook-up.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#996909] shrink-0 mt-0.5" />
                  <span>Factory-engineered lifting lugs rated to 4x working load limit (WLL).</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#996909] shrink-0 mt-0.5" />
                  <span>Complete installation binder provided with certified engineering stamps.</span>
                </div>
              </div>
            </div>
          </div>

          {/* 6 Step Sequence */}
          <div className="mb-20">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight">
                6-Phase Subterranean Installation Process
              </h3>
              <p className="mt-2 text-sm text-gray-600">
                How our vetted excavation and rigging crews ensure a lifetime of subterranean integrity.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {steps.map((item) => (
                <div
                  key={item.step}
                  className="p-6 rounded-lg border border-gray-200 bg-gray-50 hover:bg-white hover:border-[#996909] hover:shadow-lg transition-all group"
                >
                  <div className="text-3xl font-display font-black text-[#996909] mb-3">
                    {item.step}
                  </div>
                  <h4 className="font-display font-bold text-base text-[#10263c] mb-2">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Site Readiness Checklist */}
          <div className="p-8 rounded-xl bg-gray-50 border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-tight">
                  Property &amp; Site Readiness Checklist
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  Ensure your property is prepped prior to delivery day arrival.
                </p>
              </div>
              <Button asLink href="/upload-floor-plan" size="sm">
                <span>Upload Site Map</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {siteChecklist.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded bg-white border border-gray-200 text-xs sm:text-sm text-[#10263c]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#996909] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Have Questions About Rigging on Your Property?"
        subtitle="Submit your property address or zip code. Our delivery specialists will verify route clearances, crane access radius, and local setup partners."
        ctaText="Check Delivery to Your Site"
        ctaHref="/contact"
      />
    </>
  );
}
