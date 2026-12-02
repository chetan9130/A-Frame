import React from "react";
import { ProductModel } from "@/data/products";
import { getBombShelterProducts } from "@/lib/productStore";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { HomesAvailableClient } from "@/components/sections/HomesAvailableClient";

export async function FeaturedModels({
  initialModels,
  defaultModels,
}: {
  initialModels?: ProductModel[];
  defaultModels?: ProductModel[];
}) {
  let modelsToDisplay: ProductModel[] = initialModels || [];
  if (modelsToDisplay.length === 0) {
    try {
      const dynamicProducts = await getBombShelterProducts(true);
      if (dynamicProducts && dynamicProducts.length > 0) {
        modelsToDisplay = [...dynamicProducts].sort(
          (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
        );
      }
    } catch (err) {
      console.warn("FeaturedModels error:", err);
    }
  }

  if (modelsToDisplay.length === 0) {
    return null;
  }

  return (
    <section
      id="featured-models"
      className="bg-[#f7f5ef] text-[#10263c] py-10 sm:py-14 border-b border-[#dce5ed] overflow-hidden w-full"
    >
      <div className="site-container">
        <SectionHeading
          title="Homes Available"
          highlight="Right Now"
          subtitle="Move-in ready and quick-ship modular homes, prefabs, barndominiums, and Amish built cabins nationwide."
          linkLabel={`View All Models (${modelsToDisplay.length.toLocaleString("en-US")})`}
          linkHref="/models"
        />

        <HomesAvailableClient
          models={modelsToDisplay}
          defaultModels={defaultModels}
        />
      </div>
    </section>
  );
}
