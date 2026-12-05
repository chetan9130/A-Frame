"use client";

import React, { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Users,
  Shield,
  ArrowRight,
  ShieldCheck,
  Search,
  RotateCcw,
  Share2,
  Phone,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
} from "lucide-react";
import { ProductModel } from "@/data/products";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

const PAGE_SIZE = 18;

interface CategoryPageTemplateProps {
  title: string;
  highlight?: string;
  badge: string;
  description: string;
  categoryKey: string;
  breadcrumbs: { label: string; href?: string }[];
  keyPoints?: { title: string; desc: string }[];
  products?: ProductModel[];
}

export function CategoryPageTemplate({
  title,
  highlight,
  badge,
  description,
  categoryKey,
  breadcrumbs,
  keyPoints,
  products = [],
}: CategoryPageTemplateProps) {
  const catalogRef = useRef<HTMLDivElement>(null);

  // Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStyle, setSelectedStyle] = useState("ALL");
  const [selectedBeds, setSelectedBeds] = useState("ALL");
  const [selectedBaths, setSelectedBaths] = useState("ALL");
  const [selectedLevels, setSelectedLevels] = useState("ALL");
  const [selectedSize, setSelectedSize] = useState("ALL");
  const [selectedBudget, setSelectedBudget] = useState("ALL");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [currentPage, setCurrentPage] = useState(1);
  const [shareCopiedId, setShareCopiedId] = useState<string | null>(null);

  // Sync initial query from URL search parameters if any
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      if (q) setSearchQuery(q);
      const pageParam = parseInt(params.get("page") || "1", 10);
      if (!isNaN(pageParam) && pageParam > 1) setCurrentPage(pageParam);
    }
  }, []);

  // Filter and sort items
  const filteredModels = useMemo(() => {
    let result = (products || []).filter((model) => {
      // 1. Text Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = (model.name || "").toLowerCase().includes(q);
        const matchDesc = (model.description || "").toLowerCase().includes(q);
        const matchCat = (model.category || "").toLowerCase().includes(q);
        const matchSpecs = (model.specs || "").toLowerCase().includes(q);
        if (!matchTitle && !matchDesc && !matchCat && !matchSpecs) return false;
      }

      // 2. Bedrooms filter
      if (selectedBeds !== "ALL") {
        const beds = (model as any).bedrooms || 0;
        const text = `${model.specs || ""} ${model.capacity || ""} ${model.name || ""}`.toLowerCase();
        if (selectedBeds === "1") {
          const match = beds === 1 || text.includes("1 bed") || text.includes("1-bed");
          if (!match) return false;
        } else if (selectedBeds === "2") {
          const match = beds === 2 || text.includes("2 bed") || text.includes("2-bed");
          if (!match) return false;
        } else if (selectedBeds === "3") {
          const match = beds === 3 || text.includes("3 bed") || text.includes("3-bed");
          if (!match) return false;
        } else if (selectedBeds === "4+") {
          const match = beds >= 4 || text.includes("4 bed") || text.includes("5 bed") || text.includes("6 bed") || text.includes("7 bed") || text.includes("8 bed");
          if (!match) return false;
        }
      }

      // 3. Bathrooms filter
      if (selectedBaths !== "ALL") {
        const baths = (model as any).bathrooms || 0;
        const text = `${model.specs || ""} ${model.capacity || ""}`.toLowerCase();
        if (selectedBaths === "1") {
          const match = baths === 1 || text.includes("1 bath");
          if (!match) return false;
        } else if (selectedBaths === "2") {
          const match = baths === 2 || text.includes("2 bath");
          if (!match) return false;
        } else if (selectedBaths === "3+") {
          const match = baths >= 3 || text.includes("3 bath") || text.includes("4 bath") || text.includes("5 bath");
          if (!match) return false;
        }
      }

      // 4. Levels / Stories filter
      if (selectedLevels !== "ALL") {
        const stories = (model as any).stories || 0;
        const text = `${model.name || ""} ${model.description || ""}`.toLowerCase();
        if (selectedLevels === "1") {
          const match = stories === 1 || text.includes("1 story") || text.includes("single story") || text.includes("1 level");
          if (!match && stories > 1) return false;
        } else if (selectedLevels === "2+") {
          const match = stories >= 2 || text.includes("2 story") || text.includes("two story") || text.includes("2 level");
          if (!match) return false;
        }
      }

      // 5. Size (sq ft) filter
      if (selectedSize !== "ALL") {
        const sqft = (model as any).sqft || 0;
        if (selectedSize === "under-1000") {
          if (sqft > 0 && sqft >= 1000) return false;
        } else if (selectedSize === "1000-2000") {
          if (sqft > 0 && (sqft < 1000 || sqft > 2000)) return false;
        } else if (selectedSize === "2000-3000") {
          if (sqft > 0 && (sqft < 2000 || sqft > 3000)) return false;
        } else if (selectedSize === "3000+") {
          if (sqft > 0 && sqft < 3000) return false;
        }
      }

      // 6. Budget filter
      if (selectedBudget !== "ALL") {
        const price = model.rawPrice || 0;
        if (selectedBudget === "under-100k") {
          if (price <= 0 || price > 100000) return false;
        } else if (selectedBudget === "100k-250k") {
          if (price < 100000 || price > 250000) return false;
        } else if (selectedBudget === "250k-500k") {
          if (price < 250000 || price > 500000) return false;
        } else if (selectedBudget === "500k+") {
          if (price < 500000) return false;
        }
      }

      return true;
    });

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => {
        const pa = a.rawPrice || 0;
        const pb = b.rawPrice || 0;
        if (!pa && !pb) return 0;
        if (!pa) return 1;
        if (!pb) return -1;
        return pa - pb;
      });
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => {
        const pa = a.rawPrice || 0;
        const pb = b.rawPrice || 0;
        if (!pa && !pb) return 0;
        if (!pa) return 1;
        if (!pb) return -1;
        return pb - pa;
      });
    }

    return result;
  }, [
    products,
    searchQuery,
    selectedBeds,
    selectedBaths,
    selectedLevels,
    selectedSize,
    selectedBudget,
    sortBy,
  ]);

  // Pagination calculation
  const totalItems = filteredModels.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const validPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedModels = useMemo(() => {
    const start = (validPage - 1) * PAGE_SIZE;
    return filteredModels.slice(start, start + PAGE_SIZE);
  }, [filteredModels, validPage]);

  // Page switch handler with smooth scroll to top of catalog
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (newPage === 1) {
        url.searchParams.delete("page");
      } else {
        url.searchParams.set("page", String(newPage));
      }
      window.history.replaceState({}, "", url.toString());
      if (catalogRef.current) {
        const yOffset = -90;
        const y = catalogRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedStyle("ALL");
    setSelectedBeds("ALL");
    setSelectedBaths("ALL");
    setSelectedLevels("ALL");
    setSelectedSize("ALL");
    setSelectedBudget("ALL");
    setSortBy("featured");
    setCurrentPage(1);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("q");
      url.searchParams.delete("page");
      window.history.replaceState({}, "", url.toString());
    }
  };

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedStyle !== "ALL" ||
    selectedBeds !== "ALL" ||
    selectedBaths !== "ALL" ||
    selectedLevels !== "ALL" ||
    selectedSize !== "ALL" ||
    selectedBudget !== "ALL" ||
    sortBy !== "featured";

  // Share link handler
  const handleShare = async (model: ProductModel, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/models/${model.id}` : "";
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopiedId(model.id);
      setTimeout(() => setShareCopiedId(null), 2500);
    }
  };

  // Helper to format specs subtitle line
  const formatSpecsLine = (model: ProductModel) => {
    const ext = model as any;
    const parts: string[] = [];
    if (ext.sqft) {
      parts.push(`${Number(ext.sqft).toLocaleString()} sq ft`);
    } else if (model.capacity) {
      const sqMatch = model.capacity.match(/(\d+[\d,]*\s*sq\s*ft)/i);
      if (sqMatch) parts.push(sqMatch[1]);
    }

    if (ext.bedrooms) {
      parts.push(`${ext.bedrooms} Bed`);
    } else if (model.specs) {
      const bedMatch = model.specs.match(/(\d+)\s*Bed/i);
      if (bedMatch) parts.push(`${bedMatch[1]} Bed`);
    }

    if (ext.bathrooms) {
      parts.push(`${ext.bathrooms} Bath`);
    } else if (model.specs) {
      const bathMatch = model.specs.match(/(\d+(?:\.\d+)?)\s*Bath/i);
      if (bathMatch) parts.push(`${bathMatch[1]} Bath`);
    }

    if (parts.length > 0) return parts.join(" | ");
    return model.specs || model.capacity || "Custom Floor Plan Available";
  };

  // Helper to format clean display title for the CTA banner
  const cleanCategoryName = (
    breadcrumbs?.[breadcrumbs.length - 1]?.label ||
    [title, highlight].filter(Boolean).join(" ")
  )
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

  // Generate pagination page numbers with ellipsis
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (validPage > 3) pages.push("ellipsis");
      const start = Math.max(2, validPage - 1);
      const end = Math.min(totalPages - 1, validPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (validPage < totalPages - 2) pages.push("ellipsis");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <>
      <SubPageHeader
        badge={badge}
        title={title}
        highlight={highlight}
        description={description}
        breadcrumbs={breadcrumbs}
      />

      <section ref={catalogRef} className="bg-[#f8f9fa] text-[#202b22] py-10 lg:py-14 border-t border-gray-200">
        <div className="site-container">
          {/* Engineering Highlights */}
          {keyPoints && keyPoints.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
              {keyPoints.map((pt, i) => (
                <div
                  key={i}
                  className="p-5 rounded-xl border border-gray-200/90 bg-white shadow-xs hover:shadow-md transition-shadow"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#47634a]/10 text-[#47634a] flex items-center justify-center font-display font-black text-xs mb-2.5">
                    0{i + 1}
                  </div>
                  <h4 className="font-display font-bold text-xs uppercase tracking-wide text-[#202b22] mb-1">
                    {pt.title}
                  </h4>
                  <p className="text-[11px] text-gray-600 leading-relaxed">
                    {pt.desc}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* ── Search & Filter Controls Card (Matching ModularHome / BombShelters Theme) ── */}
          <div className="bg-white p-4 sm:p-5 rounded-[14px] border border-gray-200 shadow-[0_4px_20px_rgba(0,0,0,0.03)] mb-8">
            {/* Search Input Row */}
            <div className="relative mb-3.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={`Search in ${cleanCategoryName} plans by name, style, or type...`}
                className="w-full h-11 pl-10 pr-24 rounded-lg border border-gray-300 bg-white text-xs sm:text-sm text-[#202b22] placeholder-gray-400 focus:outline-none focus:border-[#202b22] focus:ring-1 focus:ring-[#202b22] transition-all"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#47634a] hover:bg-orange-50 rounded transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset All Filters</span>
                </button>
              )}
            </div>

            {/* Filter Dropdowns Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
              {/* Category / Sub-type */}
              <div className="relative">
                <select
                  value={selectedStyle}
                  onChange={(e) => {
                    setSelectedStyle(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="ALL">All Categories</option>
                  <option value="Modular">Modular</option>
                  <option value="Shelter">Hardened Shelter</option>
                  <option value="Bunker">Subterranean Bunker</option>
                  <option value="Cabin">Cabin Series</option>
                </select>
              </div>

              {/* Architectural Style */}
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e: any) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="featured">All Styles / Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              {/* Bedrooms */}
              <div className="relative">
                <select
                  value={selectedBeds}
                  onChange={(e) => {
                    setSelectedBeds(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="ALL">Any Beds</option>
                  <option value="1">1 Bed</option>
                  <option value="2">2 Beds</option>
                  <option value="3">3 Beds</option>
                  <option value="4+">4+ Beds</option>
                </select>
              </div>

              {/* Bathrooms */}
              <div className="relative">
                <select
                  value={selectedBaths}
                  onChange={(e) => {
                    setSelectedBaths(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="ALL">Any Baths</option>
                  <option value="1">1 Bath</option>
                  <option value="2">2 Baths</option>
                  <option value="3+">3+ Baths</option>
                </select>
              </div>

              {/* Levels / Stories */}
              <div className="relative">
                <select
                  value={selectedLevels}
                  onChange={(e) => {
                    setSelectedLevels(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="ALL">Any Levels</option>
                  <option value="1">1 Level / Single Story</option>
                  <option value="2+">2+ Levels / Multi-Story</option>
                </select>
              </div>

              {/* Size */}
              <div className="relative">
                <select
                  value={selectedSize}
                  onChange={(e) => {
                    setSelectedSize(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="ALL">Any Size</option>
                  <option value="under-1000">Under 1,000 sq ft</option>
                  <option value="1000-2000">1,000 - 2,000 sq ft</option>
                  <option value="2000-3000">2,000 - 3,000 sq ft</option>
                  <option value="3000+">3,000+ sq ft</option>
                </select>
              </div>

              {/* Budget */}
              <div className="relative col-span-2 sm:col-span-1">
                <select
                  value={selectedBudget}
                  onChange={(e) => {
                    setSelectedBudget(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full h-9 px-2.5 rounded-md border border-gray-200 bg-[#f9fafb] text-[11px] font-semibold text-gray-700 hover:border-gray-300 focus:bg-white focus:outline-none focus:border-[#202b22]"
                >
                  <option value="ALL">All Budgets</option>
                  <option value="under-100k">Under $100k</option>
                  <option value="100k-250k">$100k - $250k</option>
                  <option value="250k-500k">$250k - $500k</option>
                  <option value="500k+">$500k+</option>
                </select>
              </div>
            </div>
          </div>

          {/* ── Summary & Pagination Counter Bar ── */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-3 border-b border-gray-200 text-xs text-gray-600">
            <div>
              {totalItems > 0 ? (
                <span>
                  Showing{" "}
                  <strong className="text-[#202b22] font-bold">
                    {(validPage - 1) * PAGE_SIZE + 1} - {Math.min(validPage * PAGE_SIZE, totalItems)}
                  </strong>{" "}
                  of <strong className="text-[#202b22] font-bold">{totalItems}</strong> models in{" "}
                  <strong className="text-[#202b22] font-bold">{cleanCategoryName}</strong>
                </span>
              ) : (
                <span>No models found matching your criteria.</span>
              )}
            </div>
            {totalPages > 1 && (
              <div className="text-gray-500 font-mono text-[11px]">
                Page <strong className="text-[#202b22]">{validPage}</strong> of{" "}
                <strong className="text-[#202b22]">{totalPages}</strong>
              </div>
            )}
          </div>

          {/* ── Products Grid (3 Columns on Large Screens matching Image 3) ── */}
          {totalItems === 0 ? (
            <div className="text-center py-16 p-8 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="font-display font-black text-lg text-gray-800 uppercase tracking-tight">
                No Models Found
              </h3>
              <p className="text-xs text-gray-500 mt-1.5 max-w-md mx-auto leading-relaxed">
                No designs currently match the applied filter criteria. Try resetting filters or searching for another term.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-md bg-[#202b22] hover:bg-[#47634a] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Reset All Filters
                </button>
                <Button asLink href="/models" size="sm" variant="outline" className="border-gray-300">
                  <span>Browse All 500+ Models</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {paginatedModels.map((model) => {
                const tagLabel = model.badge?.text || (cleanCategoryName.toUpperCase().includes("BOMB") ? "HARDENED • BUNKER" : "MODULAR • RESIDENCE");

                return (
                  <div
                    key={model.id}
                    className="catalog-product-card group relative flex flex-col overflow-hidden bg-white"
                  >
                    {/* Top Card Bar: Badge + Share Button */}
                    <div className="px-4 pt-3.5 pb-2 flex items-center justify-between border-b border-gray-100 bg-white">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-orange-50 text-[10px] font-display font-black tracking-wider uppercase text-[#47634a] border border-orange-200/80">
                          {tagLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleShare(model, e)}
                        className="p-1.5 rounded-full text-gray-400 hover:text-[#202b22] hover:bg-gray-100 transition-colors relative"
                        title="Share Model Link"
                        aria-label="Share Model"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        {shareCopiedId === model.id && (
                          <span className="absolute right-0 -bottom-6 bg-black text-white text-[9px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap shadow-md z-30">
                            Copied!
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Image Container with 4:3 Aspect Ratio and subtle hover zoom */}
                    <Link
                      href={`/models/${model.id}`}
                      className="relative block aspect-[4/3] w-full bg-[#f4f8fb] overflow-hidden p-2 transition-colors"
                    >
                      <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                          src={model.imageUrl || "/images/shelter-plans/plan-01-thumb.jpg"}
                          alt={model.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-contain p-2 group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </div>
                    </Link>

                    {/* Card Content & Action Area */}
                    <div className="flex-1 flex flex-col p-5 bg-white border-t border-gray-100">
                      {/* Model Title */}
                      <h3 className="font-display font-bold text-xl text-[#202b22] group-hover:text-[#47634a] transition-colors line-clamp-2">
                        <Link href={`/models/${model.id}`} className="focus:outline-none">
                          {model.name}
                        </Link>
                      </h3>

                      {/* Specs Subtitle */}
                      <p className="text-sm text-gray-500 mt-1 font-sans tracking-tight line-clamp-2">
                        {formatSpecsLine(model)}
                      </p>

                      {/* Starting Price */}
                      <div className="mt-3 flex items-baseline gap-1.5">
                        {model.rawPrice > 0 ? (
                          <span className="font-display font-black text-xl text-[#425c44] tracking-tight">
                            {model.price}
                          </span>
                        ) : (
                          <span className="font-display font-bold text-sm text-[#47634a] uppercase tracking-wide">
                            Call 812-595-4033
                          </span>
                        )}
                      </div>

                      {/* Action Buttons: View Details, Get Quote, Call Icon */}
                      <div className="mt-5 pt-3.5 border-t border-gray-100 flex items-center gap-2">
                        <Link
                          href={`/models/${model.id}`}
                          className="flex-1 h-10 px-3 rounded-md bg-white border border-[#cfd8cd] hover:bg-[#eff3ed] text-[#253d2b] font-display font-semibold text-sm flex items-center justify-center transition-colors shadow-xs"
                        >
                          View Details
                        </Link>
                        <Link
                          href={`/quote?model=${model.id}`}
                          className="flex-1 h-10 px-3 rounded-md gold-finish font-display font-semibold text-sm flex items-center justify-center transition-colors shadow-xs"
                        >
                          Get Quote
                        </Link>
                        <a
                          href="tel:+18125954033"
                          className="h-10 w-10 shrink-0 rounded-md bg-[#253d2b] hover:bg-[#172b1c] text-[#f4c653] flex items-center justify-center transition-colors shadow-xs"
                          title="Call 812-595-4033"
                          aria-label="Call 812-595-4033"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Modern Pagination Controls ── */}
          {totalPages > 1 && (
            <div className="mt-12 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-gray-500 order-2 sm:order-1 font-mono">
                Showing page <strong>{validPage}</strong> of <strong>{totalPages}</strong> ({totalItems} total models)
              </div>

              <div className="flex items-center gap-1.5 order-1 sm:order-2">
                {/* Previous Button */}
                <button
                  type="button"
                  disabled={validPage <= 1}
                  onClick={() => handlePageChange(validPage - 1)}
                  className="h-9 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-xs font-bold text-[#202b22] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {/* Page Numbers */}
                <div className="flex items-center gap-1">
                  {getPageNumbers().map((p, pIdx) => {
                    if (p === "ellipsis") {
                      return (
                        <span key={`el-${pIdx}`} className="px-2 py-1 text-gray-400 font-mono text-xs">
                          …
                        </span>
                      );
                    }
                    const isActive = p === validPage;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handlePageChange(p)}
                        className={`h-9 min-w-[36px] px-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#47634a] text-white shadow-xs"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>

                {/* Next Button */}
                <button
                  type="button"
                  disabled={validPage >= totalPages}
                  onClick={() => handlePageChange(validPage + 1)}
                  className="h-9 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-xs font-bold text-[#202b22] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <CtaBanner
        title={`Ready to Plan Your ${cleanCategoryName} Project?`}
        subtitle="Talk with our team about models, available options, site planning, and delivery."
        ctaText="Request Free Consultation"
        ctaHref="/contact"
      />
    </>
  );
}
