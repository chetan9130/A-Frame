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
  if (!initialModels) {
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

  // Send only the fields rendered by the interactive model cards to the browser.
  const card = ({id, name, price, badge, category, specs, capacity, imageUrl}: ProductModel) =>
    ({id, name, price, badge, category, specs, capacity, imageUrl});
  return (
    <section
      id="featured-models"
      className="bg-[#f7f5ef] text-[#202b22] py-10 sm:py-14 border-b border-[#dce5ed] overflow-hidden w-full"
    >
      <div className="site-container">
        <SectionHeading
          title="Homes Available"
          highlight="Right Now"
          subtitle="Move-in ready and quick-ship modular homes, prefabs, barndominiums, and A-frame homes nationwide."
          linkLabel={`View All Models (${modelsToDisplay.length.toLocaleString("en-US")})`}
          linkHref="/models"
        />

        <HomesAvailableClient
          models={modelsToDisplay.map(card)}
          defaultModels={defaultModels?.map(card)}
        />
      </div>
    </section>
  );
}
