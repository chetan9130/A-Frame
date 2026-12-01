import { brandedContent } from "@/config/brand";
import React from "react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { supabaseAdmin, supabase, isSupabaseConfigured } from "@/lib/supabase";
import { getMemoryPages } from "@/lib/cmsStore";
import { filterSafe } from "@/lib/safeFilter";
import { sanitizeRichHtml } from "@/lib/sanitizeHtml";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    slug: string;
  };
}

async function getCmsPage(slug: string) {
  const clean = slug.toLowerCase().trim();
  if (isSupabaseConfigured()) {
    try {
      const { data } = await (supabaseAdmin || supabase)
        .from("pages")
        .select("*")
        .or(`slug.eq.${filterSafe(clean)},handle.eq.${filterSafe(clean)}`)
        .maybeSingle();
      if (data && data.status !== "DRAFT" && data.published !== false) {
        return brandedContent(data);
      }
    } catch {}
  }
  const mem = getMemoryPages().find(
    (p: any) => (p.slug === clean || p.handle === clean) && p.status !== "DRAFT"
  );
  return mem || null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const page = await getCmsPage(params.slug);
  const fallbackTitle = params.slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  return {
    title: page?.seo_title || page?.seoTitle || `${page?.title || fallbackTitle} | Amish Built Cabins`,
    description:
      page?.seo_description ||
      page?.meta_description ||
      page?.metaDescription ||
      page?.subtitle ||
      "Official documentation and architectural guidelines from Amish Built Cabins.",
  };
}

export default async function DynamicCmsPage({ params }: PageProps) {
  const page = await getCmsPage(params.slug);
  // Unknown or unpublished slugs must return a real 404 (not a 200 with filler text).
  if (!page) notFound();
  const formattedTitle =
    page?.title ||
    params.slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  const description =
    page?.subtitle || "Official documentation and architectural guidelines from Amish Built Cabins.";
  const htmlContent = sanitizeRichHtml(page?.body_html || page?.content || "");

  return (
    <>
      <SubPageHeader
        badge="INFORMATION"
        title={formattedTitle.toUpperCase()}
        description={description}
        breadcrumbs={[{ label: formattedTitle }]}
      />

      <section className="bg-paper text-[#10263c] py-16">
        <div className="site-container max-w-4xl">
          <div className="p-8 sm:p-12 rounded-2xl bg-gray-50 border border-gray-200">
            <h2 className="font-display font-bold text-2xl uppercase tracking-tight text-[#10263c] mb-4">
              {formattedTitle}
            </h2>
            {htmlContent ? (
              <div
                className="prose prose-sm sm:prose-base max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: htmlContent }}
              />
            ) : (
              <p className="text-sm text-gray-700 leading-relaxed">
                Amish Built Cabins designs, manufactures, and installs certified subterranean blast shelters, storm bunkers, and resilient steel cabins across all 50 states. For personalized assistance, contact our direct dispatch line at 812-595-4033.
              </p>
            )}
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

