import React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import { Clock, ArrowRight, Play, Phone } from "lucide-react";
import { getBombShelterVideoBySlug, getBombShelterVideos, VideoItem } from "@/lib/videosStore";
import { formatVideoDate, formatVideoViews } from "@/lib/videoUtils";
import { ShareTourButton } from "@/components/videos/ShareTourButton";

export const dynamic = "force-dynamic";

interface PageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const vid = await getBombShelterVideoBySlug(params.slug);
  if (!vid) return { title: "Video Not Found | Amish Built Cabins" };

  return {
    title: `${vid.title} | Amish Built Cabins Video Tours`,
    description: (vid.description || "").slice(0, 160),
    openGraph: {
      title: vid.title,
      description: (vid.description || "").slice(0, 160),
      images: vid.thumbnail || vid.imageUrl ? [{ url: vid.thumbnail || vid.imageUrl }] : [],
    },
  };
}

export default async function VideoDetailPage({ params }: PageProps) {
  const vid = await getBombShelterVideoBySlug(params.slug);
  if (!vid) {
    notFound();
  }

  const allVideos = await getBombShelterVideos(8);
  const otherVideos = allVideos
    .filter((v: VideoItem) => v.slug !== vid.slug && v.id !== vid.id)
    .slice(0, 4);
  const formattedDate = formatVideoDate(vid.date, vid.publishedAt);
  const formattedViews = formatVideoViews(vid.views);

  return (
    <div className="bg-white text-[#10263c] min-h-screen py-6 sm:py-8 lg:py-10">
      <div className="site-container">
        {/* Compact Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-[#415a6b] mb-5 overflow-hidden"
        >
          <Link href="/" className="hover:text-[#996909] shrink-0 transition-colors">
            Home
          </Link>
          <span className="shrink-0">/</span>
          <Link href="/videos" className="hover:text-[#996909] shrink-0 transition-colors">
            Videos
          </Link>
          <span className="shrink-0">/</span>
          <span className="text-[#996909] font-medium truncate">{vid.title}</span>
        </nav>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* LEFT COLUMN: Video Player + Meta + Title + Description */}
          <div className="lg:col-span-8 space-y-5">
            {/* 16:9 YouTube Player */}
            <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-[#0b223a] shadow-lg border border-[#dce5ed]">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${vid.youtubeVideoId || vid.youtubeId}?rel=0`}
                title={vid.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* Meta Bar & Share Tour Button */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#415a6b]">
                <span className="px-2.5 py-1 rounded-full bg-[#996909] text-white text-[10px] font-display font-bold uppercase tracking-wider">
                  {vid.category || "Building Tours"}
                </span>

                <span className="inline-flex items-center gap-1 font-medium">
                  <Clock className="w-3.5 h-3.5 text-[#996909]" />
                  <span>{vid.duration || "10:00"}</span>
                </span>

                <span className="text-[#cbd8e4]">•</span>
                <span>{formattedDate}</span>

                {vid.views && (
                  <>
                    <span className="text-[#cbd8e4]">•</span>
                    <span>{formattedViews}</span>
                  </>
                )}
              </div>

              <ShareTourButton title={vid.title} />
            </div>

            {/* Video Title */}
            <h1 className="font-display font-black text-2xl sm:text-[30px] lg:text-[34px] uppercase text-[#10263c] leading-[1.15] tracking-tight">
              {vid.title}
            </h1>

            {/* Video Description & Details Card */}
            <div className="rounded-2xl bg-[#f7f5ef] border border-[#dce5ed] p-5 sm:p-6">
              <h2 className="text-[11px] font-display font-bold uppercase tracking-[0.12em] text-[#996909] mb-3">
                Video Description &amp; Details
              </h2>
              <div className="text-sm text-[#415a6b] leading-relaxed whitespace-pre-line break-words">
                {vid.description ||
                  "Watch this full home walkthrough and factory tour from Amish Built Cabins. Contact our team for pricing, floor plans, and nationwide delivery options."}
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR: Build Your Dream Home CTA + More Video Tours */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-28">
            {/* Dark Navy CTA Card */}
            <div className="rounded-2xl bg-[#102d49] text-white p-6 shadow-md border border-[#a17b39]/35">
              <p className="text-[10px] font-display font-bold uppercase tracking-[0.14em] text-[#f4c653]">
                Inspired by this video?
              </p>
              <h2 className="mt-1.5 font-display font-extrabold text-2xl uppercase tracking-tight leading-tight text-white">
                Build Your Dream Home
              </h2>
              <p className="mt-2 text-xs sm:text-[13px] text-white/80 leading-relaxed">
                Customize your floor plan, choose finishes, and get an instant transparent estimate.
              </p>
              <div className="mt-5 space-y-2.5">
                <Link
                  href="/quote"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl gold-finish font-display font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
                >
                  <span>Get a Quote Now</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="tel:+18125954033"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-display font-bold text-xs uppercase tracking-wider transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#f4c653]" />
                  <span>Call 812-595-4033</span>
                </a>
              </div>
            </div>

            {/* More Video Tours */}
            {otherVideos.length > 0 && (
              <div>
                <h3 className="text-xs font-display font-bold uppercase tracking-[0.12em] text-[#415a6b] mb-3">
                  More Video Tours
                </h3>

                <div className="space-y-3">
                  {otherVideos.map((other: VideoItem) => (
                    <Link
                      key={other.slug || other.id}
                      href={`/videos/${other.slug}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-white border border-[#dce5ed] hover:border-[#996909] hover:shadow-md transition-all group"
                    >
                      <div className="relative w-24 aspect-[16/10] rounded-lg overflow-hidden bg-[#102d49] shrink-0">
                        <Image
                          src={other.thumbnail || other.imageUrl || "/images/affordable/hero.webp"}
                          alt={other.title}
                          fill
                          sizes="96px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                          <span className="w-6 h-6 rounded-full gold-finish flex items-center justify-center">
                            <Play className="w-3 h-3 fill-[#10263c] text-[#10263c] ml-0.5" />
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <h4 className="font-sans font-bold text-xs text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2 leading-snug">
                          {other.title}
                        </h4>
                        <p className="mt-1 text-[11px] text-[#415a6b] truncate">
                          {other.duration || "10:00"} • {other.category || "Building Tours"}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
