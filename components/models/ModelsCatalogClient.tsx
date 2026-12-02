"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Users,
  Shield,
  ArrowRight,
  Award,
  Crown,
  Flame,
  Sparkles,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Share2,
  Phone,
} from "lucide-react";
import { ExtendedProductModel } from "@/lib/productStore";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

const PAGE_SIZE = 18;

const CATEGORIES = [
  "All Models",
  "Bomb Shelters",
  "Modular Homes",
  "Cabins",
  "Barndominiums",
  "House Kits",
  "Tiny Homes",
  "ADUs & Granny Pods",
  "A-Frames",
  "Prefab Homes",
  "Park Models",
  "Commercial Modular Buildings",
];

interface ModelsCatalogClientProps {
  initialModels: ExtendedProductModel[];
}

export function ModelsCatalogClient({ initialModels }: ModelsCatalogClientProps) {
  const catalogRef = useRef<HTMLDivElement>(null);
  const [selectedCategory, setSelectedCategory] = useState("All Models");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [modelsList, setModelsList] = useState<ExtendedProductModel[]>(initialModels);
  const [currentPage, setCurrentPage] = useState(1);
  const [shareCopiedId, setShareCopiedId] = useState<string | null>(null);

  // Prefill from header search query string and page
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("q");
      if (q) setSearchQuery(q);
      const p = parseInt(params.get("page") || "1", 10);
      if (!isNaN(p) && p > 1) setCurrentPage(p);
    }
  }, []);

  const badgeStyles: Record<string, { className: string; icon: React.ReactNode }> = {
    green: { className: "bg-[#16a34a]", icon: <Award className="w-3 h-3" /> },
    gold: { className: "bg-[#795005]", icon: <Crown className="w-3 h-3" /> },
    blue: { className: "bg-[#2563eb]", icon: <Flame className="w-3 h-3" /> },
    red: { className: "bg-[#996909]", icon: <Sparkles className="w-3 h-3" /> },
    purple: { className: "bg-[#7c3aed]", icon: <TrendingUp className="w-3 h-3" /> },
  };

  const filteredModels = useMemo(() => {
    let result = modelsList.filter((model) => {
      const matchCat =
        selectedCategory === "All Models" ||
        (model.category || "").toLowerCase().includes(selectedCategory.toLowerCase()) ||
        selectedCategory.toLowerCase().includes((model.category || "").toLowerCase());
      const matchSearch =
        model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (model.description || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (model.category || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });

    if (sortBy === "featured") {
      result.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
    } else if (sortBy === "price-asc") {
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
  }, [selectedCategory, searchQuery, sortBy, modelsList]);

  // Pagination calculation
  const totalItems = filteredModels.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const validPage = Math.min(Math.max(1, currentPage), totalPages);

  const paginatedModels = useMemo(() => {
    const start = (validPage - 1) * PAGE_SIZE;
    return filteredModels.slice(start, start + PAGE_SIZE);
  }, [filteredModels, validPage]);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (newPage === 1) url.searchParams.delete("page");
      else url.searchParams.set("page", String(newPage));
      window.history.replaceState({}, "", url.toString());
      if (catalogRef.current) {
        const yOffset = -90;
        const y = catalogRef.current.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    }
  };

  const handleShare = async (model: ExtendedProductModel, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/models/${model.id}` : "";
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopiedId(model.id);
      setTimeout(() => setShareCopiedId(null), 2500);
    }
  };

  const formatSpecsLine = (model: ExtendedProductModel) => {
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
    return model.specs || model.capacity || "Commercial Structural Steel";
  };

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
        badge="Find your place to call home"
        title="Explore Our"
        highlight="Home Models"
        description="Discover modular homes, prefab designs, tiny homes, cabins, and more. Compare models and find the right fit for your life."
        breadcrumbs={[{ label: "Models Catalog" }]}
      />

      <section ref={catalogRef} className="bg-[#f8f9fa] text-[#10263c] py-12 border-t border-gray-200">
        <div className="site-container">
          {/* Controls Bar */}
          <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-xs mb-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full lg:w-96">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search homes, layouts, or features..."
                className="w-full text-xs sm:text-sm pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:border-[#10263c] focus:ring-1 focus:ring-[#10263c]"
              />
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Sort & Count */}
            <div className="flex items-center justify-between lg:justify-end gap-4">
              <span className="text-xs text-gray-500 font-medium">
                Showing <strong>{(validPage - 1) * PAGE_SIZE + 1} - {Math.min(validPage * PAGE_SIZE, totalItems)}</strong> of <strong>{totalItems}</strong> Models
              </span>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e: any) => {
                    setSortBy(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="text-xs py-2 px-3 rounded-lg border border-gray-300 bg-[#f9fafb] focus:outline-none focus:border-[#10263c]"
                >
                  <option value="featured">Featured First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setCurrentPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#10263c] text-white shadow-xs"
                    : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid of Models */}
          {totalItems === 0 ? (
            <div className="text-center py-16 p-8 rounded-2xl bg-white border border-gray-200 shadow-xs">
              <Shield className="w-10 h-10 text-gray-400 mx-auto mb-3" />
              <h3 className="font-display font-bold text-lg text-gray-800">No Models Found</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                No models match your current filter combination. Try clearing your search query or selecting a different category.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory("All Models");
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
                className="mt-4 px-4 py-2 bg-[#996909] text-white rounded text-xs font-semibold hover:bg-[#795005] transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
              {paginatedModels.map((model) => {
                const isBunker = (model.category || "").toLowerCase().includes("bomb") || (model.category || "").toLowerCase().includes("shelter");
                const tagLabel = model.badge?.text || (isBunker ? "HARDENED • BUNKER" : "MODULAR • RESIDENCE");

                return (
                  <div
                    key={model.id}
                    className="catalog-product-card group relative flex flex-col overflow-hidden bg-white"
                  >
                    {/* Top Bar */}
                    <div className="px-4 pt-3.5 pb-2 flex items-center justify-between border-b border-gray-100 bg-white">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-orange-50 text-[10px] font-display font-black tracking-wider uppercase text-[#996909] border border-orange-200/80">
                          {tagLabel}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleShare(model, e)}
                        className="p-1.5 rounded-full text-gray-400 hover:text-[#10263c] hover:bg-gray-100 transition-colors relative"
                        title="Share Model Link"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        {shareCopiedId === model.id && (
                          <span className="absolute right-0 -bottom-6 bg-black text-white text-[9px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap shadow-md z-30">
                            Copied!
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Image */}
                    <Link
                      href={`/models/${model.id}`}
                      className="relative block aspect-[4/3] w-full bg-[#f4f8fb] overflow-hidden p-2 transition-colors"
                    >
                      <div className="relative w-full h-full flex items-center justify-center">
                        <Image
                          src={model.primaryImageUrl || model.imageUrl || "/images/shelter-plans/plan-01-thumb.jpg"}
                          alt={model.name}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-contain p-2 group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </div>
                    </Link>

                    {/* Content */}
                    <div className="flex-1 flex flex-col p-5 bg-white border-t border-gray-100">
                      <h3 className="font-display font-bold text-xl text-[#10263c] group-hover:text-[#996909] transition-colors line-clamp-2">
                        <Link href={`/models/${model.id}`}>
                          {model.name}
                        </Link>
                      </h3>

                      <p className="text-sm text-gray-500 mt-1 font-sans tracking-tight line-clamp-2">
                        {formatSpecsLine(model)}
                      </p>

                      <div className="mt-3 flex items-baseline gap-1.5">
                        {model.rawPrice > 0 ? (
                          <span className="font-display font-black text-xl text-[#795005] tracking-tight">
                            {model.price}
                          </span>
                        ) : (
                          <span className="font-display font-bold text-sm text-[#996909] uppercase tracking-wide">
                            Call 812-595-4033
                          </span>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-5 pt-3.5 border-t border-gray-100 flex items-center gap-2">
                        <Link
                          href={`/models/${model.id}`}
                          className="flex-1 h-10 px-3 rounded-md bg-white border border-[#cbdbe6] hover:bg-[#edf6fc] text-[#102d49] font-display font-semibold text-sm flex items-center justify-center transition-colors shadow-xs"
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
                          className="h-10 w-10 shrink-0 rounded-md bg-[#102d49] hover:bg-[#0b223a] text-[#f4c653] flex items-center justify-center transition-colors shadow-xs"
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-12 pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-gray-500 order-2 sm:order-1 font-mono">
                Showing page <strong>{validPage}</strong> of <strong>{totalPages}</strong> ({totalItems} total models)
              </div>

              <div className="flex items-center gap-1.5 order-1 sm:order-2">
                <button
                  type="button"
                  disabled={validPage <= 1}
                  onClick={() => handlePageChange(validPage - 1)}
                  className="h-9 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-xs font-bold text-[#10263c] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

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
                            ? "bg-[#996909] text-white shadow-xs"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={validPage >= totalPages}
                  onClick={() => handlePageChange(validPage + 1)}
                  className="h-9 px-3 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-white text-xs font-bold text-[#10263c] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:cursor-not-allowed"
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
        title="Ready to Build Your Hardened Shelter?"
        subtitle="Talk with our team about models, available options, site planning, and delivery."
        ctaText="Request Free Consultation"
        ctaHref="/contact"
      />
    </>
  );
}
