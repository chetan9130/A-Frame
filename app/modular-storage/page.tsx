import React from "react";
import { Metadata } from "next";
import { CategoryPageTemplate } from "@/components/templates/CategoryPageTemplate";
import { getProductsByCategory } from "@/lib/productStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Modular Storage Buildings & Garages | Amish Built Cabins",
  description:
    "Durable Amish-built modular storage buildings, garages, workshops, and utility sheds delivered nationwide.",
};

export default async function ModularStoragePage() {
  const products = await getProductsByCategory("Modular Storage");

  return (
    <CategoryPageTemplate
      badge="AMISH CRAFTSMANSHIP"
      title="MODULAR STORAGE &"
      highlight="WORKSHOPS"
      description="Durable factory-built storage buildings, workshops, and garages crafted with solid framing and weather-resistant siding for long-lasting utility."
      categoryKey="Modular Storage"
      products={products}
      breadcrumbs={[{ label: "Modular Storage" }]}
      keyPoints={[
        {
          title: "Heavy-Duty Framing",
          desc: "Built with quality lumber and structural trusses engineered for heavy snow and wind loads.",
        },
        {
          title: "Custom Doors & Ramps",
          desc: "Configure roll-up garage doors, double barn doors, windows, and loft storage.",
        },
        {
          title: "Weather-Tight Construction",
          desc: "Metal or shingle roofing with moisture barriers to protect tools, equipment, and vehicles.",
        },
        {
          title: "Fast On-Site Delivery",
          desc: "Delivered ready to use directly onto your prepared gravel pad or concrete slab.",
        },
      ]}
    />
  );
}
