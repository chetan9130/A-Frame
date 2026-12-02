import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { VideoItem } from "@/lib/videosStore";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function VideoToursSection({
  videos,
  totalCount,
}: {
  videos: VideoItem[];
  totalCount?: number;
}) {
  if (!videos || videos.length === 0) return null;

  const list = videos.slice(0, 5);
  const label = totalCount && totalCount > 5 ? `View All Videos (${totalCount.toLocaleString("en-US")})` : "View All Videos";

  return (
    <section className="bg-[#f7f5ef] text-[#10263c] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <SectionHeading
          title="Watch Our"
          highlight="Home Tours"
          subtitle="Take a virtual tour of modular homes, cabins, factory builds, deliveries, and finished interiors."
          linkLabel={label}
          linkHref="/videos"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {list.map((video) => {
            const href = `/videos/${video.slug || video.youtubeVideoId || video.id}`;
            const thumb = video.thumbnail || video.imageUrl || "/images/affordable/hero.webp";
            return (
              <Link
                key={video.id || video.slug}
                href={href}
                className="flex flex-col rounded-lg overflow-hidden bg-white border border-[#dce5ed] shadow-sm hover:shadow-xl hover:border-[#996909]/60 transition-all group"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-[#10263c]">
                  <Image
                    src={thumb}
                    alt={video.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 240px"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/25 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <span className="w-11 h-11 rounded-full bg-[#996909] group-hover:scale-110 transition-transform text-white flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </div>
                  {video.duration && (
                    <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[10px] font-mono font-semibold">
                      {video.duration}
                    </span>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between">
                  <h3 className="font-display font-bold text-[14px] leading-snug text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2">
                    {video.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[#64748b]">
                    <span>{video.category || "Building Tours"}</span>
                    <span>{video.date || ""}</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
