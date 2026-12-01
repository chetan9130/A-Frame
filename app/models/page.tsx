import React from "react";
import { Metadata } from "next";
import { getBombShelterProducts } from "@/lib/productStore";
import { ModelsCatalogClient } from "@/components/models/ModelsCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home Models, Modular Homes & Cabins | Amish Built Cabins",
  description:
    "Explore modular homes, prefab designs, cabins, tiny homes, house kits, and specialty buildings. Compare models and find your next home.",
};

export default async function ModelsPage() {
  const products = await getBombShelterProducts(true);

  return <ModelsCatalogClient initialModels={products} />;
}
