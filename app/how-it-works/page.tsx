import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Compass,
  FileCheck2,
  HardHat,
  Truck,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Phone,
  Layers,
  Wrench,
  Award,
} from "lucide-react";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "How It Works: From Browsing to Your New Home | Amish Built Cabins",
  description:
    "Explore five steps to planning your home: browse models, discuss options, request an estimate, and plan delivery and setup.",
};

export default function HowItWorksPage() {
  const processSteps = [
  {
    "step": "01",
    "title": "Explore Homes",
    "subtitle": "Start with the way you want to live.",
    "desc": "Browse home types, floor plans, and available models. Compare living areas and features to build a shortlist that fits your needs.",
    "deliverables": [
      "Browse the catalog",
      "Compare layouts",
      "Save model links"
    ]
  },
  {
    "step": "02",
    "title": "Discuss Your Project",
    "subtitle": "Make room for your priorities.",
    "desc": "Tell the team about your location, budget, timeline, and preferred model. Discuss available options and any site requirements.",
    "deliverables": [
      "Project consultation",
      "Available options",
      "Site requirements"
    ]
  },
  {
    "step": "03",
    "title": "Review Your Estimate",
    "subtitle": "Understand the scope before moving forward.",
    "desc": "Request an estimate and review what is included. Discuss delivery, site preparation, installation, and any financing options separately.",
    "deliverables": [
      "Project estimate",
      "Delivery considerations",
      "Financing discussion"
    ]
  },
  {
    "step": "04",
    "title": "Plan Delivery & Setup",
    "subtitle": "Coordinate the details for your site.",
    "desc": "Confirm the delivery route, required permits, site access, and installation arrangements with the project team. Requirements vary by model and location.",
    "deliverables": [
      "Site access plan",
      "Delivery coordination",
      "Installation planning"
    ]
  },
  {
    "step": "05",
    "title": "Prepare for Your New Home",
    "subtitle": "A thoughtful start to your next chapter.",
    "desc": "Review the handover process, product documentation, and maintenance information with your builder. Confirm any remaining work and local inspections.",
    "deliverables": [
      "Handover checklist",
      "Product documentation",
      "Care and maintenance"
    ]
  }
];

  return (
    <>
      <SubPageHeader
        badge="YOUR HOME JOURNEY"
        title="From First Look to"
        highlight="Your New Home"
        description="A clear path from exploring home models to planning the details of your project."
        breadcrumbs={[{ label: "How It Works" }]}
      />

      <section className="bg-paper text-[#10263c] py-16">
        <div className="site-container">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 text-[#996909] text-xs font-display font-bold uppercase tracking-wider mb-2">
              <span>PROVEN MANUFACTURING LIFECYCLE</span>
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-[#10263c]">
              How Your Home Comes to Life
            </h2>
            <p className="mt-3 text-sm text-gray-600 leading-relaxed">
              Know what to discuss at each stage, from your first questions to delivery and handover.
            </p>
          </div>

          {/* Timeline Sequence */}
          <div className="space-y-12 max-w-4xl mx-auto">
            {processSteps.map((step, idx) => (
              <div
                key={step.step}
                className="relative flex flex-col md:flex-row gap-8 p-6 sm:p-8 rounded-2xl border border-gray-200 bg-gray-50/60 hover:bg-white hover:border-[#996909] hover:shadow-xl transition-all"
              >
                {/* Step badge */}
                <div className="flex flex-col items-center md:items-start shrink-0">
                  <span className="text-4xl sm:text-5xl font-display font-black text-[#996909]">
                    {step.step}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-gray-400 mt-1">
                    PHASE {idx + 1}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="font-display font-extrabold text-xl sm:text-2xl uppercase tracking-tight text-[#10263c]">
                    {step.title}
                  </h3>
                  <div className="text-xs sm:text-sm font-semibold text-[#996909] mt-0.5 mb-3">
                    {step.subtitle}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-4">
                    {step.desc}
                  </p>

                  <div className="pt-4 border-t border-gray-200 flex flex-wrap gap-2">
                    {step.deliverables.map((item, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-gray-200 text-[11px] font-semibold text-gray-700 shadow-sm"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#996909]" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Guarantee Banner */}
          <div className="mt-16 max-w-4xl mx-auto p-8 rounded-2xl bg-[#091e33] text-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#996909]/20 text-[#ecc05c] flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-display font-bold text-lg uppercase tracking-wide">
                  Guaranteed Structural Integrity
                </h4>
                <p className="text-xs text-gray-400 mt-0.5">
                  Every shelter comes with a lifetime structural steel warranty and certified blast engineering stamps.
                </p>
              </div>
            </div>

            <Button asLink href="/quote" size="md" className="shrink-0">
              <span>Start Phase 01</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      </section>

      <CtaBanner
        title="Ready to Begin Step 01 For Your Property?"
        subtitle="Schedule a free preliminary consultation with our lead structural engineers. We review parcel viability, floor plan layouts, and deliverable timelines."
        ctaText="Schedule Your Consultation"
        ctaHref="/contact"
      />
    </>
  );
}

