import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import {
  Users,
  Shield,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Award,
} from "lucide-react";
import { getBombShelterCollectionBySlug } from "@/lib/collectionsStore";
import { getBombShelterProducts, ExtendedProductModel } from "@/lib/productStore";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const col = await getBombShelterCollectionBySlug(params.slug);
  if (!col || String(col.status || "").toUpperCase() === "DRAFT") {
    return { title: "Collection Not Found | Amish Built Cabins" };
  }

  return {
    title: `${col.name} Collection | Amish Built Cabins`,
    description: (col.description || "").slice(0, 160),
    openGraph: {
      title: col.name,
      description: col.description,
      images: col.imageUrl ? [{ url: col.imageUrl }] : [],
    },
  };
}

export default async function CollectionDetailPage({ params }: PageProps) {
  const col = await getBombShelterCollectionBySlug(params.slug);
  if (!col || String(col.status || "").toUpperCase() === "DRAFT") {
    notFound();
  }

  const allProducts = await getBombShelterProducts(true);

  // Match products relevant to this collection (prioritize explicit product_collections membership)
  const explicitMatches = allProducts.filter(
    (m: ExtendedProductModel) =>
      (col.id && m.collectionIds?.includes(col.id)) ||
      (Array.isArray(col.productIds) && col.productIds.includes(m.id))
  );

  const matchingModels =
    explicitMatches.length > 0
      ? explicitMatches
      : allProducts.filter((m: ExtendedProductModel) => {
          const slug = col.slug.toLowerCase();
          const cat = (m.category || "").toLowerCase();
          const name = (m.name || "").toLowerCase();
          if (slug === "under-100k") return m.rawPrice < 100000;
          if (slug === "luxury-estates" || slug.includes("luxury"))
            return cat.includes("luxury") || m.rawPrice >= 149000;
          if (slug.includes("storm") || slug.includes("tornado"))
            return cat.includes("storm") || cat.includes("safe") || cat.includes("bomb") || cat.includes("shelter");
          if (slug.includes("cabin"))
            return cat.includes("cabin") || cat.includes("a-frame") || name.includes("cabin");
          if (slug.includes("safe-room")) return cat.includes("safe") || cat.includes("adu");
          if (slug.includes("barndo")) return cat.includes("barndo") || name.includes("barndo");
          if (slug.includes("house-kit") || slug.includes("kit"))
            return cat.includes("kit") || name.includes("kit");
          if (slug.includes("tiny")) return cat.includes("tiny") || name.includes("tiny");
          if (slug.includes("adu")) return cat.includes("adu") || name.includes("adu");
          return cat.includes(slug) || slug.includes(cat) || name.includes(slug);
        });

  const displayModels = matchingModels.length > 0 ? matchingModels : allProducts.slice(0, 12);

  return (
    <>
      <SubPageHeader
        badge={col.badge}
        title={col.name.toUpperCase()}
        description={col.description}
        breadcrumbs={[
          { label: "Collections", href: "/collections" },
          { label: col.name },
        ]}
      />

      <section className="bg-paper text-[#10263c] py-16">
        <div className="site-container">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10 pb-4 border-b border-gray-200">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#996909] block">
                {col.name}
              </span>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-[#10263c] mt-0.5">
                Curated Models ({displayModels.length})
              </h2>
            </div>
            <Button asLink href="/quote" size="sm">
              <span>Get Custom Quote</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayModels.map((model: ExtendedProductModel) => (
              <div
                key={model.id}
                className="relative flex flex-col rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-xl hover:border-[#996909] transition-all duration-300 group cursor-pointer"
              >
                <Link
                  href={`/models/${model.id}`}
                  className="relative z-20 block aspect-[4/3] w-full overflow-hidden bg-white border-b border-gray-100 p-3"
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    <Image
                      src={model.primaryImageUrl || model.imageUrl}
                      alt={model.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </Link>

                <div className="flex-1 flex flex-col p-5">
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                        {model.category}
                      </span>
                      {model.badge?.text && (
                        <span className="relative z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 text-[10px] font-display font-bold uppercase tracking-wider text-[#996909] border border-red-200">
                          <ShieldCheck className="w-3 h-3 text-[#996909]" />
                          <span>{model.badge.text}</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-base text-[#10263c] group-hover:text-[#996909] transition-colors mt-0.5 line-clamp-2 min-h-[2.75rem]">
                      <Link
                        href={`/models/${model.id}`}
                        className="after:absolute after:inset-0 after:z-10 focus:outline-none"
                      >
                        {model.name}
                      </Link>
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                      {(model.description || "").replace(/<[^>]*>/g, "")}
                    </p>

                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-xs text-gray-400">Turnkey from</span>
                      <span className="font-display font-black text-xl text-[#996909]">
                        {model.price}
                      </span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-gray-400" />
                        <span>{model.capacity}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-gray-400" />
                        <span className="truncate max-w-[100px]">{model.specs}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2 relative z-20">
                    <Link
                      href={`/models/${model.id}`}
                      className="flex-1 py-2 px-3 rounded bg-gray-100 hover:bg-[#10263c] hover:text-white text-[#10263c] font-display font-semibold uppercase tracking-wider text-[11px] text-center transition-colors"
                    >
                      Specifications
                    </Link>
                    <Link
                      href={`/quote?model=${model.id}`}
                      className="py-2 px-3 rounded gold-finish font-display font-semibold uppercase tracking-wider text-[11px] text-center transition-colors"
                    >
                      Quote
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner
        title="Ready to Plan Your New Home?"
        subtitle="Talk with our team about models, available options, site planning, and delivery."
        ctaText="Request Free Consultation"
        ctaHref="/contact"
      />
    </>
  );
}
