import Link from "next/link";
import { CATALOG_CATEGORIES } from "@/config/catalog-category-map";
import { isBombShelterProduct } from "@/lib/homepageProducts";
import React from "react";
import { Metadata } from "next";
import { getProductsByCategory, getBombShelterProducts } from "@/lib/productStore";
import { ModelsCatalogClient } from "@/components/models/ModelsCatalogClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home Models, Modular Homes & Cabins | A Frames",
  description:
    "Explore modular homes, prefab designs, cabins, tiny homes, house kits, and specialty buildings. Compare models and find your next home.",
};

const budgets: Record<string, [number, number, string]> = {
  under75: [0, 75000, "Under $75K"], mid: [75000, 150000, "$75K – $150K"],
  upper: [150000, 250000, "$150K – $250K"], premium: [250000, Infinity, "$250K+"],
};

export default async function ModelsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const param = (name: string) => typeof searchParams[name] === "string" ? String(searchParams[name]).trim() : "";
  const type = Object.hasOwn(CATALOG_CATEGORIES, param("type")) ? CATALOG_CATEGORIES[param("type")] : undefined;
  const budget = Object.hasOwn(budgets, param("budget")) ? budgets[param("budget")] : undefined;
  const beds = Number(param("beds")) || 0;
  const baths = Number(param("baths")) || 0;
  const location = param("location");
  const products = type ? await getProductsByCategory(type.productType) : await getBombShelterProducts(true);
  const results = products.filter(model => {
    if (budget && (!model.rawPrice || model.rawPrice < budget[0] || model.rawPrice >= budget[1])) return false;
    if (budget && !type && isBombShelterProduct(model)) return false;
    const specs = [model.specs, model.capacity, model.name].join(" ");
    const bedrooms = model.bedrooms ?? Number(specs.match(/(\d+)\s*[- ]?bed/i)?.[1] || 0);
    const bathrooms = model.bathrooms ?? Number(specs.match(/(\d+(?:\.\d+)?)\s*[- ]?bath/i)?.[1] || 0);
    return bedrooms >= beds && bathrooms >= baths;
  });
  const selection = [type?.label, budget?.[2], beds > 0 && beds + "+ bedrooms", baths > 0 && baths + "+ bathrooms", location && "Delivery to " + location].filter(Boolean);
  return <>
    {selection.length > 0 && <div className="site-container py-3 text-sm flex flex-wrap gap-3 items-center">
      <strong>Your search</strong>{selection.join(" · ")}
      <Link className="underline" href="/models">Clear filters</Link>
    </div>}
    <ModelsCatalogClient key={JSON.stringify(searchParams)} initialModels={results} />
  </>;
}
