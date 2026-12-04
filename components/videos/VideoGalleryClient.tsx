"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Play, Search, X } from "lucide-react";
import type { VideoItem } from "@/lib/videosStore";
import { formatVideoDate, formatVideoViews } from "@/lib/videoUtils";
import { ShareTourButton } from "./ShareTourButton";

const PAGE_SIZE = 12;

function categoriesFor(video: VideoItem) {
  const category = video.category.trim() || "Building Tours";
  return video.isShort && category !== "Shorts" ? [category, "Shorts"] : [category];
}

function numericViews(value = "") {
  const count = value.replaceAll(",", "").trim();
  const multiplier = /\d\s*m/i.test(count) ? 1_000_000 : /\d\s*k/i.test(count) ? 1_000 : 1;
  return (parseFloat(count) || 0) * multiplier;
}

export default function VideoGalleryClient({ initialVideos }: { initialVideos: VideoItem[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const matches = useMemo(() => {
    const query = search.trim().toLowerCase();
    return initialVideos.filter(video =>
      [video.title, video.description, ...categoriesFor(video)].some(text => text.toLowerCase().includes(query))
    );
  }, [initialVideos, search]);

  const counts = useMemo(() => {
    const totals = new Map<string, number>();
    for (const video of matches) {
      for (const name of categoriesFor(video)) totals.set(name, (totals.get(name) || 0) + 1);
    }
    return totals;
  }, [matches]);

  const results = useMemo(() => {
    const list = matches.filter(video => !category || categoriesFor(video).includes(category));
    return list.sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "views") return numericViews(b.views) - numericViews(a.views);
      return (Date.parse(b.publishedAt || b.date || "") || 0) - (Date.parse(a.publishedAt || a.date || "") || 0);
    });
  }, [matches, category, sort]);

  const pages = Math.ceil(results.length / PAGE_SIZE);
  const start = (page - 1) * PAGE_SIZE;
  const filters = Array.from(counts.keys());
  if (category && !counts.has(category)) filters.push(category);

  function changeSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function changePage(value: number) {
    setPage(value);
    document.getElementById("tour-results")?.focus({ preventScroll: true });
    document.getElementById("tour-results")?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="bg-[#f7f5ef] text-[#10263c]">
      <header className="relative isolate overflow-hidden bg-[#10263c] text-white">
        <Image src="/images/affordable/cabin-hero.webp" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0a1a29]/95 via-[#10263c]/85 to-[#10263c]/55" />
        <div className="site-container py-12 sm:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-white/85">
            <Link href="/" className="hover:underline">Home</Link><ChevronRight size={14} />Video tours
          </nav>
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-6xl">Cabin &amp; Factory Video Tours</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90">Step inside Amish-built cabins, explore floor plans, and see how our homes come together.</p>
          <div className="relative mt-7 max-w-xl text-[#10263c]">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2" />
            <input aria-label="Search video tours" placeholder="Search tours by keyword or model" value={search} onChange={e => changeSearch(e.target.value)}
              className="w-full rounded-lg bg-white py-3.5 pl-12 pr-12 text-base focus-visible:outline-[#f4c653]" />
            {search && <button type="button" aria-label="Clear search" onClick={() => changeSearch("")} className="absolute inset-y-0 right-0 px-4"><X size={18} /></button>}
          </div>
        </div>
      </header>

      <section aria-label="Video tour library" className="site-container py-8 sm:py-12">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2 border-b border-[#d8d6cb] pb-6">
          {[null, ...filters].map(name => (
            <button key={name ?? "__all"} aria-pressed={category === name} onClick={() => { setCategory(name); setPage(1); }}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${category === name ? "border-[#10263c] bg-[#10263c] text-white" : "border-[#d8d6cb] bg-white hover:border-[#996909]"}`}>
              {name ?? "All"} <span className="text-xs opacity-80">{(name === null ? matches.length : counts.get(name) || 0).toLocaleString("en-US")}</span>
            </button>
          ))}
        </div>
        <div id="tour-results" tabIndex={-1} className="flex scroll-mt-36 flex-wrap items-center justify-between gap-3 py-5 text-sm text-[#415a6b]">
          <p role="status">{results.length ? `Showing ${start + 1}–${Math.min(start + PAGE_SIZE, results.length)} of ${results.length.toLocaleString("en-US")} video tours` : "0 video tours"}</p>
          <label className="flex items-center gap-2">Sort by
            <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }} className="rounded-md border border-[#d8d6cb] bg-white px-2 py-2 text-[#10263c]">
              <option value="newest">Newest first</option><option value="views">Most viewed</option><option value="title">Title (A–Z)</option>
            </select>
          </label>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.slice(start, start + PAGE_SIZE).map(video => {
            const href = `/videos/${video.slug}`;
            return (
              <article key={video.id || video.slug} className="relative flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#deddd4] bg-white">
                <div className="relative aspect-video bg-[#10263c]">
                  <Image src={video.thumbnail || video.imageUrl} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
                  <span className="absolute left-3 top-3 rounded bg-[#10263c] px-2 py-1 text-xs font-semibold text-white">{video.category}</span>
                  <span className="absolute inset-0 m-auto grid h-12 w-12 place-items-center rounded-full bg-black/65 text-white"><Play size={21} fill="currentColor" /></span>
                  {video.duration && <span className="absolute bottom-3 right-3 rounded bg-black/85 px-2 py-1 text-xs text-white">{video.duration}</span>}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h2 className="font-display text-xl font-bold leading-tight">
                    <Link href={href} className="line-clamp-2 hover:underline after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset">{video.title}</Link>
                  </h2>
                  <p className="mb-5 mt-2 line-clamp-2 text-sm leading-relaxed text-[#415a6b]">{video.description}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[#ebe9e2] pt-3 text-xs text-[#415a6b]">
                    {video.views && <span className="inline-flex items-center gap-1"><Eye size={14} />{formatVideoViews(video.views)}</span>}
                    {(video.date || video.publishedAt) && <span>{formatVideoDate(video.date, video.publishedAt)}</span>}
                    <div className="relative ml-auto"><ShareTourButton title={video.title} href={href} /></div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {!results.length && <div className="py-16 text-center">
          <h2 className="font-display text-2xl font-bold">No video tours found</h2>
          {(search || category) && <button onClick={() => { changeSearch(""); setCategory(null); }} className="mt-3 underline">Clear filters</button>}
        </div>}
        {pages > 1 && <nav aria-label="Video tour pages" className="mt-10 flex items-center justify-center gap-4 text-sm">
          <button disabled={page === 1} onClick={() => changePage(page - 1)} className="inline-flex items-center gap-1 rounded-md border bg-white px-3 py-2 disabled:opacity-40"><ChevronLeft size={16} />Previous</button>
          <span>Page {page} of {pages}</span>
          <button disabled={page === pages} onClick={() => changePage(page + 1)} className="inline-flex items-center gap-1 rounded-md border bg-white px-3 py-2 disabled:opacity-40">Next<ChevronRight size={16} /></button>
        </nav>}
      </section>
    </div>
  );
}
