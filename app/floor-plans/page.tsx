import React from "react";
import { Metadata } from "next";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { getBombShelterFloorPlans } from "@/lib/floorPlansStore";
import { FloorPlansCatalog } from "@/components/floor-plans/FloorPlansCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home Floor Plans & Cabin Designs | Amish Built Cabins",
  description:
    "Browse home floor plans, cabin layouts, and design packages. Compare available spaces and find inspiration for your project.",
};

export default async function FloorPlansPage() {
  let plansToDisplay = [] as Awaited<ReturnType<typeof getBombShelterFloorPlans>>;
  try {
    const dynamicPlans = await getBombShelterFloorPlans(true);
    plansToDisplay = dynamicPlans;
  } catch (err) {
    console.error("FloorPlansPage fetch failed:", err);
  }

  return (
    <>
      <SubPageHeader
        badge="ARCHITECTURAL BLUEPRINTS"
        title="Find Your"
        highlight="Floor Plan"
        description="Explore practical layouts for your home, guest house, or cabin. Find a design that fits the way you live."
        breadcrumbs={[{ label: "Floor Plans" }]}
      />

      <section className="bg-[#f9fafb] text-[#10263c] py-16">
        <div className="site-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl uppercase tracking-tight text-[#10263c]">
              Thoughtful Plans. Everyday Possibilities.
            </h2>
            <p className="mt-3 text-sm text-gray-600">
              Compare layouts, living areas, and available design packages. Check each plan's details for included documents and customization options.
            </p>
          </div>

          <FloorPlansCatalog initialPlans={plansToDisplay} />
        </div>
      </section>

      <CtaBanner
        title="Have Your Own Sketch or Architectural Idea?"
        subtitle="Upload your CAD, PDF, or hand-drawn concept to discuss your ideas with our team."
        ctaText="Upload Custom Sketch"
        ctaHref="/upload-floor-plan"
      />
    </>
  );
}
