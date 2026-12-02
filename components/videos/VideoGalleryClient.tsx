"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Play,
  Clock,
  Calendar,
  Eye,
  ArrowRight,
  Search,
  X,
  Share2,
  Check,
  Film,
  SlidersHorizontal,
} from "lucide-react";
import { VideoItem } from "@/lib/videosStore";
import { formatVideoDate, formatVideoViews } from "@/lib/videoUtils";

interface VideoGalleryClientProps {
  initialVideos: VideoItem[];
}

export default function VideoGalleryClient({ initialVideos }: VideoGalleryClientProps) {
  const [videos] = useState<VideoItem[]>(initialVideos);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"newest" | "views" | "title">("newest");

  // Lightbox popup modal for instant autoplay playback
  const [activeModalVideo, setActiveModalVideo] = useState<VideoItem | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Extract all categories dynamically
  const categories = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => {
      if (v.category && v.category.trim()) {
        set.add(v.category.trim());
      }
    });
    return ["All", ...Array.from(set)];
  }, [videos]);

  // Filtered & sorted videos
  const filteredVideos = useMemo(() => {
    let result = [...videos];

    if (selectedCategory !== "All") {
      result = result.filter(
        (v) => (v.category || "").toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      result = result.filter(
        (v) =>
          (v.title || "").toLowerCase().includes(q) ||
          (v.description || "").toLowerCase().includes(q) ||
          (v.category || "").toLowerCase().includes(q)
      );
    }

    if (sortBy === "newest") {
      result.sort((a, b) => {
        const dateA = new Date(a.publishedAt || a.date || 0).getTime();
        const dateB = new Date(b.publishedAt || b.date || 0).getTime();
        return dateB - dateA;
      });
    } else if (sortBy === "views") {
      result.sort((a, b) => {
        const numA = parseInt(String(a.views || "0").replace(/[^0-9]/g, "")) || 0;
        const numB = parseInt(String(b.views || "0").replace(/[^0-9]/g, "")) || 0;
        return numB - numA;
      });
    } else if (sortBy === "title") {
      result.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }

    return result;
  }, [videos, selectedCategory, search, sortBy]);

  // Close popup modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModalVideo(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleShare = async (slug: string) => {
    const url = `${window.location.origin}/videos/${slug}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(url);
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 2500);
    }
  };

  return (
    <div className="bg-[#f7f5ef] text-[#10263c]">
      {/* FILTER, SEARCH & MAIN GALLERY */}
      <section className="py-12 sm:py-16">
        <div className="site-container">
          {/* Header & Controls Toolbar */}
          <div className="bg-white rounded-2xl p-6 border border-[#dce5ed] shadow-sm mb-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl uppercase tracking-tight text-[#10263c]">
                  All Video Walkthroughs &amp; Factory Tours
                </h2>
                <p className="mt-1 text-xs text-[#415a6b]">
                  Watch Amish Built Cabins walkthroughs, modular home factory tours, and nationwide delivery showcases.
                </p>
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-80">
                <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search videos by title or topic..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-[#dce5ed] bg-[#f7f5ef] text-xs font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#996909]"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Tabs & Sort */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100">
              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold tracking-tight whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#102d49] text-white shadow-xs"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-2 shrink-0 text-xs text-gray-500 font-medium">
                <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
                <span>Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e: any) => setSortBy(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#dce5ed] bg-[#f7f5ef] text-xs font-bold text-[#10263c] focus:outline-none focus:ring-1 focus:ring-[#996909] cursor-pointer"
                >
                  <option value="newest">Newest First</option>
                  <option value="views">Most Viewed</option>
                  <option value="title">Title (A-Z)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6 text-xs text-[#415a6b]">
            <span>
              Showing <strong className="text-[#10263c]">{filteredVideos.length}</strong>{" "}
              {filteredVideos.length === 1 ? "video" : "videos"}
              {selectedCategory !== "All" && ` in ${selectedCategory}`}
              {search && ` matching "${search}"`}
            </span>
          </div>

          {/* Videos Grid */}
          {filteredVideos.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-[#dce5ed] p-8">
              <Film className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display font-bold text-lg text-[#10263c]">No Videos Found</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                No video tours matched your current search or category filter. Try clearing your search or switching categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("All");
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-[#996909] hover:bg-[#795005] text-white text-xs font-bold inline-block cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {filteredVideos.map((vid, idx) => {
                const formattedDate = formatVideoDate(vid.date, vid.publishedAt);
                const formattedViews = formatVideoViews(vid.views);

                return (
                  <div
                    key={vid.slug || vid.id || idx}
                    className="flex flex-col rounded-2xl overflow-hidden border border-[#dce5ed] bg-white shadow-sm hover:shadow-xl hover:border-[#996909] transition-all group duration-300"
                  >
                    {/* Thumbnail with Overlay & Badges */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-950">
                      <Image
                        src={vid.thumbnail || vid.imageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80"}
                        alt={vid.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />

                      {/* Dark gradient shadow */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none" />

                      {/* Clickable Play Overlay -> Opens Autoplay Lightbox Popup */}
                      <button
                        type="button"
                        onClick={() => setActiveModalVideo(vid)}
                        className="absolute inset-0 flex items-center justify-center cursor-pointer group/btn"
                        title="Click to play video immediately"
                        aria-label={`Play ${vid.title}`}
                      >
                        <div className="w-14 h-14 rounded-full gold-finish flex items-center justify-center shadow-lg group-hover/btn:scale-110 transition-transform">
                          <Play className="w-5 h-5 ml-0.5 fill-[#10263c] text-[#10263c]" />
                        </div>
                      </button>

                      {/* Top Left: Category */}
                      <span className="absolute top-3 left-3 text-[10px] font-mono font-bold uppercase tracking-wider text-white bg-black/80 px-2.5 py-1 rounded-md backdrop-blur-xs border border-white/10">
                        {vid.category || "Building Tour"}
                      </span>

                      {/* Top Right: Published Date */}
                      <span className="absolute top-3 right-3 text-[10px] font-mono font-bold text-white bg-black/80 px-2 py-0.5 rounded-md backdrop-blur-xs border border-white/10 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#f4c653]" />
                        <span>{formattedDate}</span>
                      </span>

                      {/* Bottom Left: Views */}
                      {vid.views && (
                        <span className="absolute bottom-3 left-3 text-[10px] font-mono font-semibold text-gray-200 bg-black/80 px-2 py-0.5 rounded-md backdrop-blur-xs flex items-center gap-1">
                          <Eye className="w-3 h-3 text-gray-300" />
                          <span>{formattedViews}</span>
                        </span>
                      )}

                      {/* Bottom Right: Duration */}
                      <span className="absolute bottom-3 right-3 text-[10px] font-mono font-bold text-white bg-black/90 px-2 py-0.5 rounded-md backdrop-blur-xs flex items-center gap-1 border border-white/10">
                        <Clock className="w-3 h-3 text-[#f4c653]" />
                        <span>{vid.duration || "10:00"}</span>
                      </span>
                    </div>

                    {/* Content Section */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        {/* Date header in card */}
                        <div className="flex items-center gap-2 text-[11px] font-mono text-gray-500 mb-2">
                          <Calendar className="w-3.5 h-3.5 text-[#996909]" />
                          <span>Published {formattedDate}</span>
                          <span className="text-gray-300">•</span>
                          <span>{vid.duration}</span>
                        </div>

                        <h3
                          onClick={() => setActiveModalVideo(vid)}
                          className="font-display font-bold text-base text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2 leading-snug cursor-pointer"
                        >
                          {vid.title}
                        </h3>

                        <p className="mt-2 text-xs text-[#415a6b] line-clamp-2 leading-relaxed">
                          {vid.description}
                        </p>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveModalVideo(vid)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#fdf8ec] text-[#996909] border border-[#e7d4a5] hover:bg-[#996909] hover:text-white transition-colors text-xs font-display font-bold uppercase tracking-wider cursor-pointer shadow-2xs"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Watch Video</span>
                        </button>

                        <div className="flex items-center gap-1.5">
                          {vid.slug && (
                            <button
                              type="button"
                              onClick={() => handleShare(vid.slug!)}
                              className="p-2 rounded-lg text-gray-400 hover:text-[#10263c] hover:bg-gray-100 transition-colors cursor-pointer"
                              aria-label={copiedSlug === vid.slug ? "Link copied" : "Copy video link"}
                              title="Copy video link"
                            >
                              {copiedSlug === vid.slug ? (
                                <Check className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Share2 className="w-4 h-4" />
                              )}
                            </button>
                          )}

                          <Link
                            href={`/videos/${vid.slug}`}
                            className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-[#10263c] hover:text-[#996909] transition-colors px-3 py-2 rounded-xl hover:bg-gray-100 border border-[#dce5ed]"
                            title="Open standalone video page with full details"
                          >
                            <span>Full Details</span>
                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* AUTOPLAY VIDEO LIGHTBOX POPUP MODAL */}
      {activeModalVideo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0b223a]/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setActiveModalVideo(null)}
        >
          <div
            className="bg-[#102d49] border border-[#a17b39]/35 rounded-2xl max-w-4xl w-full overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Top Bar */}
            <div className="p-4 sm:p-5 flex items-center justify-between border-b border-white/10 bg-[#0b223a]">
              <div className="flex items-center gap-2 flex-wrap max-w-[85%]">
                <span className="px-2.5 py-0.5 rounded gold-finish text-[10px] font-mono font-bold uppercase">
                  {activeModalVideo.category || "Building Tour"}
                </span>
                <span className="text-xs font-mono text-white/70">
                  {formatVideoDate(activeModalVideo.date, activeModalVideo.publishedAt)}
                </span>
                <span className="text-xs font-mono text-white/40">•</span>
                <span className="text-xs font-mono text-white/70">
                  {activeModalVideo.duration}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveModalVideo(null)}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                title="Close video (Esc)"
                aria-label="Close video popup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player Container with Autoplay=1 */}
            <div className="px-4 sm:px-6">
              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-black shadow-inner border border-white/10">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeModalVideo.youtubeVideoId || activeModalVideo.youtubeId}?autoplay=1&rel=0`}
                  title={activeModalVideo.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Modal Bottom Metadata & Actions */}
            <div className="p-4 sm:p-6 pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-xl">
                <h3 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                  {activeModalVideo.title}
                </h3>
                <p className="text-xs text-white/75 line-clamp-2 mt-1">
                  {activeModalVideo.description}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href={`/videos/${activeModalVideo.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl gold-finish text-xs font-display font-bold uppercase tracking-wider transition-all"
                >
                  <span>Full Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => handleShare(activeModalVideo.slug || "")}
                  className="p-2.5 rounded-xl border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Copy video link"
                >
                  {copiedSlug === activeModalVideo.slug ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
