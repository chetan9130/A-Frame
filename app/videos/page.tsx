import React from "react";
import { Metadata } from "next";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { getGalleryPage } from "@/lib/videoGallery";
import { triggerAutoSyncIfDue } from "@/lib/youtubeSync";
import VideoGalleryClient from "@/components/videos/VideoGalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Video Gallery & Factory Tours | Amish Built Cabins",
  description:
    "Watch Amish Built Cabins walkthroughs, modular home factory tours, delivery timelapses, and customer showcases.",
};

type Query = { [key: string]: string | string[] | undefined };

export default async function VideosPage({ searchParams }: { searchParams: Query }) {
  triggerAutoSyncIfDue();
  const param = (name: string) => typeof searchParams[name] === "string" ? searchParams[name] as string : "";
  const search = param("q").slice(0, 100);
  const category = param("category");
  const sort = param("sort") || "newest";
  const gallery = await getGalleryPage(search, category, sort, parseInt(param("page"), 10) || 1);

  return (
    <>
      <VideoGalleryClient gallery={gallery} search={search} category={category} sort={sort} />

      <CtaBanner
        title="Ready to Plan Your New Home?"
        subtitle="Talk with our team about models, available options, site planning, and delivery."
        ctaText="Request Free Consultation"
        ctaHref="/contact"
      />
    </>
  );
}
