import React from "react";
import { Metadata } from "next";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { VIDEOS } from "@/data/videos";
import { getBombShelterVideos, normalizeVideoItem } from "@/lib/videosStore";
import { triggerAutoSyncIfDue } from "@/lib/youtubeSync";
import VideoGalleryClient from "@/components/videos/VideoGalleryClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bomb Shelter Video Gallery & Factory Tours | Amish Built Cabins",
  description:
    "Watch video walk-throughs, subterranean crane installation timelapses, certified blast testing, and factory tours with interactive autoplay.",
};

export default async function VideosPage() {
  triggerAutoSyncIfDue();
  let videosToDisplay = VIDEOS.map(normalizeVideoItem);
  try {
    const dynamicList = await getBombShelterVideos(200);
    if (dynamicList && dynamicList.length > 0) {
      videosToDisplay = dynamicList;
    }
  } catch (err) {
    console.warn("VideosPage fallback:", err);
  }

  return (
    <>
      <SubPageHeader
        badge="MEDIA & DOCUMENTATION"
        title="VIDEO GALLERY &"
        highlight="FACTORY TOURS"
        description="Explore model walkthroughs, factory tours, and project videos to get to know your options."
        breadcrumbs={[{ label: "Video Gallery" }]}
      />

      <VideoGalleryClient initialVideos={videosToDisplay} />

      <CtaBanner
        title="Ready to Plan Your New Home?"
        subtitle="Talk with our team about models, available options, site planning, and delivery."
        ctaText="Request Free Consultation"
        ctaHref="/contact"
      />
    </>
  );
}
