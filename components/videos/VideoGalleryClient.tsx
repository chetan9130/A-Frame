"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, Play, Search } from "lucide-react";
import type { getGalleryPage } from "@/lib/videoGallery";
import { formatVideoDate, formatVideoViews } from "@/lib/videoUtils";
import { ShareTourButton } from "./ShareTourButton";

type Props = {
  gallery: Awaited<ReturnType<typeof getGalleryPage>>;
  search: string;
  category: string;
  sort: string;
};

export default function VideoGalleryClient({ gallery, search, category, sort }: Props) {
  const router = useRouter();
  const { videos, all, total, page, pages, start, pageSize } = gallery;
  const counts = new Map(gallery.counts);
  const filters = Array.from(counts.keys());
  if (category && !counts.has(category)) filters.push(category);

  function href(changes: { q?: string; category?: string; sort?: string; page?: number }) {
    const values = { q: search, category, sort, page: 1, ...changes };
    const params = new URLSearchParams();
    if (values.q) params.set("q", values.q);
    if (values.category) params.set("category", values.category);
    if (values.sort !== "newest") params.set("sort", values.sort);
    if (values.page > 1) params.set("page", String(values.page));
    return params.size ? `/videos?${params}` : "/videos";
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
          <form action="/videos" className="relative mt-7 flex max-w-xl gap-2 text-[#10263c]">
            {category && <input type="hidden" name="category" value={category} />}
            <input type="hidden" name="sort" value={sort} />
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2" />
            <input aria-label="Search video tours" placeholder="Search tours by keyword or model" key={search} name="q" defaultValue={search} maxLength={100}
              className="w-full rounded-lg bg-white py-3.5 pl-12 pr-12 text-base focus-visible:outline-[#f4c653]" />
            <button className="rounded-lg bg-white px-4 font-semibold">Search</button>
          </form>
        </div>
      </header>

      <section aria-label="Video tour library" className="site-container py-8 sm:py-12">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2 border-b border-[#d8d6cb] pb-6">
          {["", ...filters].map(name => (
            <button key={name ?? "__all"} aria-pressed={category === name} onClick={() => router.push(href({ category: name }), { scroll: false })}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold ${category === name ? "border-[#10263c] bg-[#10263c] text-white" : "border-[#d8d6cb] bg-white hover:border-[#996909]"}`}>
              {name || "All"} <span className="text-xs opacity-80">{(!name ? all : counts.get(name) || 0).toLocaleString("en-US")}</span>
            </button>
          ))}
        </div>
        <div id="tour-results" tabIndex={-1} className="flex scroll-mt-36 flex-wrap items-center justify-between gap-3 py-5 text-sm text-[#415a6b]">
          <p role="status">{total ? `Showing ${start + 1}–${Math.min(start + pageSize, total)} of ${total.toLocaleString("en-US")} video tours` : "0 video tours"}</p>
          <label className="flex items-center gap-2">Sort by
            <select value={sort} onChange={e => router.push(href({ sort: e.target.value }), { scroll: false })} className="rounded-md border border-[#d8d6cb] bg-white px-2 py-2 text-[#10263c]">
              <option value="newest">Newest first</option><option value="views">Most viewed</option><option value="title">Title (A–Z)</option>
            </select>
          </label>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map(video => {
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
        {!total && <div className="py-16 text-center">
          <h2 className="font-display text-2xl font-bold">No video tours found</h2>
          {(search || category) && <button onClick={() => router.push(href({ q: "", category: "" }))} className="mt-3 underline">Clear filters</button>}
        </div>}
        {pages > 1 && <nav aria-label="Video tour pages" className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm">
          <button disabled={page === 1} onClick={() => router.push(href({ page: page - 1 }) + "#tour-results")} className="inline-flex items-center gap-1 rounded-md border bg-white px-3 py-2 disabled:opacity-40"><ChevronLeft size={16} />Previous</button>
          <form className="flex items-center gap-2" onSubmit={event => {
            event.preventDefault();
            const requested = Number(new FormData(event.currentTarget).get("page"));
            router.push(href({ page: requested }) + "#tour-results");
          }}>
            <label>Page <input key={page} name="page" type="number" min={1} max={pages} required defaultValue={page}
              className="w-20 rounded-md border px-2 py-2" /> of {pages.toLocaleString("en-US")}</label>
            <button className="rounded-md border bg-white px-3 py-2">Go</button>
          </form>
          <button disabled={page === pages} onClick={() => router.push(href({ page: page + 1 }) + "#tour-results")} className="inline-flex items-center gap-1 rounded-md border bg-white px-3 py-2 disabled:opacity-40">Next<ChevronRight size={16} /></button>
        </nav>}
      </section>
    </div>
  );
}
