import React from "react";
import { brandText } from "@/config/brand";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getBombShelterProductById, getBombShelterProducts } from "@/lib/productStore";
import { getBombShelterSettings } from "@/lib/settingsStore";
import { BombShelterModelDetailClient } from "@/components/models/BombShelterModelDetailClient";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { sanitizeRichHtml, safeJsonLd } from "@/lib/sanitizeHtml";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const model = await getBombShelterProductById(params.slug, true);

  if (!model) {
    return {
      title: "Model Not Found | Amish Built Cabins",
    };
  }

  const cleanDescription =
    model.seoDescription ||
    model.metaDescription ||
    (model.description || "").replace(/<[^>]*>/g, "").slice(0, 160) ||
    "Explore this model?s layout, features, pricing, and available options with Amish Built Cabins.";

  const imgUrl =
    "primaryImageUrl" in model && model.primaryImageUrl
      ? String(model.primaryImageUrl)
      : model.imageUrl;

  const pageTitle = brandText(model.seoTitle || `${model.name} | Amish Built Cabins`);

  return {
    title: pageTitle,
    description: cleanDescription,
    alternates: {
      canonical: `https://amishbuiltcabins.com/models/${model.id}`,
    },
    openGraph: {
      title: pageTitle,
      description: cleanDescription,
      url: `https://amishbuiltcabins.com/models/${model.id}`,
      type: "website",
      images: [
        {
          url: imgUrl,
          width: 1200,
          height: 630,
          alt: model.name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: cleanDescription,
      images: [imgUrl],
    },
  };
}

export default async function ModelDetailPage({ params }: PageProps) {
  const [model, allModels, settings] = await Promise.all([
    getBombShelterProductById(params.slug, true),
    getBombShelterProducts(true),
    getBombShelterSettings(),
  ]);

  if (!model) {
    notFound();
  }

  const relatedModels = allModels.filter((m) => m.id !== model.id).slice(0, 3);

  // Schema.org Product structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: model.name,
    description: (model.description || "").replace(/<[^>]*>/g, "").slice(0, 250),
    image:
      "primaryImageUrl" in model && model.primaryImageUrl
        ? String(model.primaryImageUrl)
        : model.imageUrl,
    brand: {
      "@type": "Brand",
      name: settings.companyName || "Amish Built Cabins",
    },
    category: model.category,
    ...(model.rawPrice && model.rawPrice > 0
      ? {
          offers: {
            "@type": "Offer",
            price: model.rawPrice,
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
            url: `https://amishbuiltcabins.com/models/${model.id}`,
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <BombShelterModelDetailClient
        model={{ ...model, description: sanitizeRichHtml(model.description) }}
        relatedModels={relatedModels}
        phone={settings.phone || "812-595-4033"}
        companyName={settings.companyName || "Amish Built Cabins"}
      />

      <CtaBanner
        title="READY TO PLAN YOUR NEW HOME?"
        subtitle="Speak with our Amish Built Cabins specialists today. We coordinate factory craftsmanship, custom layouts, and nationwide turnkey delivery."
        ctaText="Request Itemized Quote"
        ctaHref={`/quote?model=${encodeURIComponent(model.id)}`}
      />
    </>
  );
}
