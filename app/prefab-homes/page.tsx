import React from "react";
import { Metadata } from "next";
import { CategoryPageTemplate } from "@/components/templates/CategoryPageTemplate";
import { CATALOG_CATEGORIES } from "@/config/catalog-category-map";
import { getProductsByCategory } from "@/lib/productStore";

const config = CATALOG_CATEGORIES["prefab-homes"];

export const metadata: Metadata = {
  title: config?.metaTitle || "prefab-homes | Amish Built Cabins",
  description: config?.metaDescription || "Engineered steel structures and shelters by Amish Built Cabins.",
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function PrefabHomesPage() {
  const products = await getProductsByCategory(config.productType);

  return (
    <CategoryPageTemplate
      badge={config.badge}
      title={config.headingTitle}
      highlight={config.headingHighlight}
      description={config.description}
      categoryKey={config.productType}
      breadcrumbs={[{ label: config.label }]}
      keyPoints={config.keyPoints}
      products={products}
    />
  );
}
