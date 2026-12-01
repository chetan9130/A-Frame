"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Clock,
  ArrowRight,
  BookOpen,
  SlidersHorizontal,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import type { BombShelterBlogPost } from "@/lib/blogStore";
import { stripHtml, truncateText, formatEditorialTitle } from "@/utils/text";

interface BlogsCatalogProps {
  initialArticles: BombShelterBlogPost[];
}

export default function BlogsCatalog({ initialArticles }: BlogsCatalogProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"featured" | "title-asc" | "title-desc">("featured");
  const [visibleCount, setVisibleCount] = useState(24);

  const dynamicCategories = useMemo(() => {
    const counts = new Map<string, number>();
    initialArticles.forEach((a) => {
      const cat = a.category || "Building Guides";
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count]) => ({ label: cat, count }));
    return [{ label: "All", count: initialArticles.length }, ...sorted];
  }, [initialArticles]);

  const filteredArticles = useMemo(() => {
    const result = initialArticles.filter((article) => {
      const matchesCategory =
        selectedCategory === "All" ||
        article.category?.toLowerCase() === selectedCategory.toLowerCase();

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        (article.excerpt || article.summary || "").toLowerCase().includes(q) ||
        article.category?.toLowerCase().includes(q) ||
        (article.tags && article.tags.some((t) => t.toLowerCase().includes(q)));

      return matchesCategory && matchesSearch;
    });

    if (sortBy === "title-asc") {
      return [...result].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "title-desc") {
      return [...result].sort((a, b) => b.title.localeCompare(a.title));
    }
    return result;
  }, [initialArticles, selectedCategory, searchQuery, sortBy]);

  const displayedArticles = filteredArticles.slice(0, visibleCount);
  const hasMore = visibleCount < filteredArticles.length;

  return (
    <div className="space-y-8">
      {/* Search, Category Filter & Sort Bar */}
      <div className="bg-white rounded-2xl border border-[#e7e9ee] p-4 sm:p-6 shadow-[0_8px_30px_rgba(16,24,40,0.05)]">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#e7e9ee]">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[#6b7280] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(24);
              }}
              placeholder="Search articles, building guides, cabin tours, cost breakdowns..."
              className="w-full pl-11 pr-4 py-3 bg-[#f6f7f9] border border-[#e7e9ee] rounded-xl text-sm font-semibold text-[#10263c] placeholder:text-[#6b7280] focus:outline-none focus:border-[#795005] focus:bg-white transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#6b7280] hover:text-[#10263c] bg-white px-2 py-0.5 rounded border border-[#e7e9ee]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Results Count & Sort Dropdown */}
          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3">
            <span className="text-xs font-extrabold text-[#6b7280] uppercase tracking-wider bg-[#f6f7f9] px-3.5 py-2 rounded-lg border border-[#e7e9ee]">
              Showing <strong className="text-[#10263c]">{displayedArticles.length}</strong> of{" "}
              <strong className="text-[#10263c]">{filteredArticles.length}</strong>
            </span>

            <div className="flex items-center gap-2 bg-[#f6f7f9] px-3.5 py-2 rounded-xl border border-[#e7e9ee]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#795005]" />
              <label htmlFor="blog-sort-select" className="text-xs font-bold text-[#6b7280]">Sort:</label>
              <select
                id="blog-sort-select"
                aria-label="Sort articles"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs font-extrabold text-[#10263c] focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured & Newest</option>
                <option value="title-asc">Title: A to Z</option>
                <option value="title-desc">Title: Z to A</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="pt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#6b7280] mr-1 shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#795005]" /> Topics:
          </span>
          {dynamicCategories.map((cat) => {
            const isActive = selectedCategory === cat.label;
            return (
              <button
                key={cat.label}
                onClick={() => {
                  setSelectedCategory(cat.label);
                  setVisibleCount(24);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? "bg-[#10263c] text-white shadow-sm"
                    : "bg-[#f6f7f9] text-[#4b5563] hover:bg-[#ebedf2] hover:text-[#10263c]"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-md font-black ${
                    isActive ? "bg-[#996909] text-[#10263c]" : "bg-white text-[#6b7280]"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Articles Grid */}
      {displayedArticles.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedArticles.map((article) => {
              const catSlug = (article.category_slug || (article.category || "building-guides").toLowerCase().replace(/[^a-z0-9]+/g, "-")).replace(/^blogs-/, "");
              const articleSlug = article.slug || article.handle;
              const imgSrc = article.image || article.image_url || article.featuredImage || "/images/hero-bunker.png";
              return (
                <Link
                  key={article.id}
                  href={`/blogs/${catSlug}/${articleSlug}`}
                  className="bg-white rounded-[18px] border border-[#e7e9ee] overflow-hidden shadow-[0_8px_25px_rgba(16,24,40,0.05)] hover:shadow-[0_16px_40px_rgba(16,24,40,0.12)] hover:-translate-y-1 transition-all duration-300 group flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                    <img
                      src={imgSrc}
                      alt={article.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60" />
                    <div className="absolute top-3.5 left-3.5">
                      <span className="bg-[#996909] text-[#10263c] font-black text-[10px] px-3 py-1 rounded-md uppercase tracking-wider shadow-sm">
                        {article.category || "Building Guides"}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-grow">
                    <div className="flex items-center justify-between gap-2 text-[#6b7280] text-xs font-bold mb-2.5">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#795005]" /> {article.readTime || "5 min read"}
                      </span>
                      <span>{article.date || "Recent"}</span>
                    </div>

                    <h2 className="text-[17px] font-black text-[#10263c] mb-2.5 group-hover:text-[#795005] transition-colors leading-snug line-clamp-2">
                      {formatEditorialTitle(article.title)}
                    </h2>

                    <p className="text-[#6b7280] text-xs leading-relaxed font-medium mb-5 flex-grow line-clamp-2">
                      {truncateText(
                        stripHtml(article.excerpt || article.summary) ||
                          (Array.isArray(article.content) ? article.content[0] : article.body_html || article.content),
                        150
                      )}
                    </p>

                    <div className="pt-4 border-t border-[#e7e9ee] flex items-center justify-between mt-auto">
                      <span className="text-[11px] font-bold text-[#6b7280] truncate max-w-[160px]">
                        By {article.author || "Amish Built Cabins Team"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-extrabold text-xs text-[#10263c] group-hover:text-[#795005] transition-colors">
                        Read Article{" "}
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Load More Pagination */}
          {hasMore && (
            <div className="pt-6 flex flex-col items-center justify-center gap-3">
              <p className="text-xs font-bold text-[#6b7280]">
                Viewing {displayedArticles.length} of {filteredArticles.length} articles
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={() => setVisibleCount((prev) => prev + 24)}
                  className="bg-[#10263c] hover:bg-[#795005] text-white font-extrabold px-7 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md inline-flex items-center gap-2 cursor-pointer"
                >
                  Load Next 24 Articles <ChevronRight className="w-4 h-4" />
                </button>
                {filteredArticles.length - visibleCount > 24 && (
                  <button
                    onClick={() => setVisibleCount(filteredArticles.length)}
                    className="bg-white hover:bg-[#f6f7f9] text-[#10263c] border border-[#d5d9e0] font-extrabold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Show All ({filteredArticles.length})
                  </button>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-[#e7e9ee]">
          <BookOpen className="w-12 h-12 text-[#795005] mx-auto mb-3 opacity-80" />
          <h3 className="text-lg font-black text-[#10263c] mb-1">No matching articles found</h3>
          <p className="text-xs text-[#6b7280] mb-5">
            Try adjusting your search keywords or selecting &quot;All&quot; topics.
          </p>
          <button
            onClick={() => {
              setSelectedCategory("All");
              setSearchQuery("");
            }}
            className="bg-[#795005] hover:bg-[#78550d] text-white font-extrabold text-xs px-5 py-2.5 rounded-lg transition-colors"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

