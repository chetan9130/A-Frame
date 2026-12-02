import React from "react";
import { Metadata } from "next";
import { CategoryPageTemplate } from "@/components/templates/CategoryPageTemplate";
import { getProductsByCategory } from "@/lib/productStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Homes & Cabins Under $100k | Amish Built Cabins",
  description:
    "Explore Amish Built Cabins, tiny homes, house kits, and compact modular homes priced under $100,000 with factory-direct savings and financing.",
};

export default async function ModularHomesUnder100kPage() {
  const products = await getProductsByCategory("Modular Homes Under $100k");

  return (
    <CategoryPageTemplate
      badge="MORE POSSIBILITIES FOR YOUR BUDGET"
      title="Homes & Cabins"
      highlight="UNDER $100K"
      description="Explore compact homes, Amish built cabins, tiny homes, and house kits with listed prices under $100,000. Contact our team for a complete project estimate."
      categoryKey="Modular Homes Under $100k"
      products={products}
      breadcrumbs={[{ label: "Homes Under $100k" }]}
      keyPoints={[
        {
          title: "Factory-Direct Value",
          desc: "Thoughtfully crafted cabins, tiny homes, and house kits built with authentic Amish quality.",
        },
        {
          title: "Ready for Year-Round Living",
          desc: "Engineered with residential insulation, durable metal roofing, and smart space-saving layouts.",
        },
        {
          title: "Low Monthly Financing",
          desc: "Flexible fixed-rate financing options tailored to fit your monthly budget.",
        },
        {
          title: "Zero Quality Compromise",
          desc: "Built with the same structural lumber and craftsmanship as our full-size modular homes.",
        },
      ]}
    />
  );
}
