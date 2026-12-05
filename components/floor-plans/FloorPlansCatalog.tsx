"use client";

import React, { useState, useMemo } from "react";
import { Search, SlidersHorizontal, Sparkles } from "lucide-react";
import { FloorPlanItem } from "@/lib/floorPlansStore";
import { FloorPlanCard } from "./FloorPlanCard";

interface FloorPlansCatalogProps {
  initialPlans: FloorPlanItem[];
}

export function FloorPlansCatalog({ initialPlans }: FloorPlansCatalogProps) {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("featured");

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    initialPlans.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All", ...Array.from(set)];
  }, [initialPlans]);

  // Filter & sort
  const filteredPlans = useMemo(() => {
    return initialPlans
      .filter((plan) => {
        // Category filter
        if (activeCategory !== "All") {
          const cat = (plan.category || "").toLowerCase();
          if (cat !== activeCategory.toLowerCase()) {
            return false;
          }
        }

        // Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const name = (plan.title || plan.name || "").toLowerCase();
          const tagline = (plan.tagline || "").toLowerCase();
          const desc = (plan.description || plan.desc || "").toLowerCase();
          const sqft = String(plan.squareFeet || plan.square_feet || plan.sqft || "");
          if (
            !name.includes(query) &&
            !tagline.includes(query) &&
            !desc.includes(query) &&
            !sqft.includes(query)
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        const priceA = a.salePrice ?? a.sale_price ?? a.price ?? 0;
        const priceB = b.salePrice ?? b.sale_price ?? b.price ?? 0;
        const sqftA = a.squareFeet ?? a.square_feet ?? a.sqft ?? 0;
        const sqftB = b.squareFeet ?? b.square_feet ?? b.sqft ?? 0;

        if (sortBy === "price_asc") return priceA - priceB;
        if (sortBy === "price_desc") return priceB - priceA;
        if (sortBy === "sqft_desc") return sqftB - sqftA;
        if (sortBy === "sqft_asc") return sqftA - sqftB;
        return 0; // default order
      });
  }, [initialPlans, activeCategory, searchQuery, sortBy]);

  return (
    <div className="space-y-8">
      {/* Search and Category Filter Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-white border border-[#e5e7eb] shadow-sm">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {categories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-[#47634a] text-white shadow-md shadow-red-600/25"
                    : "bg-[#f3f4f6] text-[#4b5563] hover:bg-[#e5e7eb] hover:text-[#202b22]"
                }`}
              >
                {category === "All" ? "All Blueprints" : category}
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search floor plans..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-[#e5e7eb] bg-[#f9fafb] focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-600/15 focus:border-[#47634a] transition-all"
            />
          </div>

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 text-xs font-semibold rounded-xl border border-[#e5e7eb] bg-[#f9fafb] hover:bg-white text-[#374151] focus:outline-none focus:ring-2 focus:ring-red-600/15 focus:border-[#47634a] transition-all cursor-pointer"
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="sqft_desc">Size: Large to Small</option>
              <option value="sqft_asc">Size: Small to Large</option>
            </select>
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#6b7280] px-1 font-medium">
        <span>
          Showing <strong className="text-[#111827]">{filteredPlans.length}</strong> architectural floor kit
          {filteredPlans.length === 1 ? "" : "s"}
        </span>
        {activeCategory !== "All" && (
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className="text-[#47634a] hover:underline font-semibold cursor-pointer"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Grid of FloorPlanCards */}
      {filteredPlans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPlans.map((plan) => (
            <FloorPlanCard key={plan.id || plan.slug} plan={plan} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center rounded-xl bg-white border border-[#e5e7eb] p-8 max-w-lg mx-auto">
          <div className="w-14 h-14 mx-auto rounded-xl bg-orange-50 text-[#47634a] flex items-center justify-center mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-sans font-black text-lg text-[#202b22]">
            No blueprint plans match your criteria
          </h3>
          <p className="mt-2 text-xs text-[#6b7280] leading-relaxed">
            Try adjusting your search terms or selecting a different blueprint category.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory("All");
              setSearchQuery("");
            }}
            className="mt-5 px-5 py-2.5 rounded-xl bg-[#111827] text-white text-xs font-bold hover:bg-black transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}

