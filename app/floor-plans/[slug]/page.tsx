import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  getBombShelterFloorPlanBySlug,
  getBombShelterFloorPlans,
  FloorPlanItem,
} from "@/lib/floorPlansStore";
import { FloorPlanDetailView } from "@/components/floor-plans/FloorPlanDetailView";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const plan = await getBombShelterFloorPlanBySlug(params.slug, true);
  if (!plan) return { title: "Floor Plan Not Found | Amish Built Cabins" };

  const title = `${plan.title || plan.name} - Architectural Floor Plan & Blueprints | Amish Built Cabins`;
  const description =
    plan.metaDescription ||
    plan.tagline ||
    plan.description ||
    plan.desc ||
    `Architectural CAD & PDF blueprint package for ${plan.title || plan.name}.`;

  const ogImage =
    plan.previewImage ||
    plan.preview_image ||
    plan.imageUrl ||
    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?q=80&w=1200&auto=format&fit=crop";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: ogImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function FloorPlanDetailPage({ params }: PageProps) {
  const plan = await getBombShelterFloorPlanBySlug(params.slug, true);

  if (!plan) {
    notFound();
  }

  const allPlans = await getBombShelterFloorPlans(true);
  const otherPlans = allPlans
    .filter(
      (p: FloorPlanItem) =>
        p.id !== plan.id && p.slug !== plan.slug && p.dbId !== plan.dbId
    )
    .slice(0, 3);

  return <FloorPlanDetailView plan={plan} relatedPlans={otherPlans} />;
}
