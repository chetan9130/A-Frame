import React from "react";
import { ChevronRight, Search, Settings, FileText, Truck } from "lucide-react";
const HOW_IT_WORKS_STEPS = [
  { step: 1, title: "Browse Homes", desc: "Explore our collection and find the right fit for your lifestyle." },
  { step: 2, title: "Customize Your Plan", desc: "Choose a model, explore layouts, and make it your own." },
  { step: 3, title: "Get a Quote", desc: "Request a clear estimate and explore financing options." },
  { step: 4, title: "Delivery & Setup", desc: "Plan your delivery and installation with our team." },
];
import { SectionHeading } from "@/components/ui/SectionHeading";

export function HowItWorks() {
  const stepIcons: Record<number, React.ReactNode> = {
    1: <Search className="w-8 h-8" strokeWidth={1.75} />,
    2: <Settings className="w-8 h-8" strokeWidth={1.75} />,
    3: <FileText className="w-8 h-8" strokeWidth={1.75} />,
    4: <Truck className="w-8 h-8" strokeWidth={1.75} />,
  };

  return (
    <section id="how-it-works" className="bg-paper text-[#10263c] py-8 sm:py-10 lg:py-10 overflow-hidden w-full">
      <div className="site-container">
        <SectionHeading
          title="How It"
          highlight="Works"
          subtitle="A simple, transparent process to get you into your new home faster."
        />

        <div className="relative">
          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {HOW_IT_WORKS_STEPS.map((step, idx) => (
              <div
                key={step.step}
                className="relative flex items-start gap-3 p-4 rounded-[14px] bg-[#ffffff] border border-gray-200 shadow-sm hover:border-[#996909]/60 hover:shadow-md transition-all group"
              >
                <span className="shrink-0 w-7 h-7 rounded-full bg-[#996909] text-white font-display font-bold text-lg flex items-center justify-center shadow-redGlow group-hover:scale-110 transition-transform">
                  {step.step}
                </span>
                <span className="shrink-0 text-[#10263c] pt-0.5">{stepIcons[step.step]}</span>
                <div>
                  <h3 className="font-display font-bold text-[16px] tracking-wide text-[#10263c]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-[13px] text-[#4a5568] leading-snug">{step.desc}</p>
                </div>

                {/* Arrow in the gap between cards */}
                {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                  <span className="hidden lg:flex absolute -right-[19px] top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white border border-gray-200 items-center justify-center shadow-xs">
                    <ChevronRight className="w-4 h-4 text-[#996909]" />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
