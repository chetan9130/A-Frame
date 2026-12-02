"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import {
  HelpCircle,
  Search,
  ChevronDown,
  ShieldCheck,
  DollarSign,
  Truck,
  Wrench,
  FileCheck2,
  ArrowRight,
  Phone,
} from "lucide-react";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";
import { Button } from "@/components/ui/Button";

interface CategorizedFaq {
  category: string;
  id: string;
  question: string;
  answer: string;
}

const EXTENDED_FAQS: CategorizedFaq[] = [
  // General & Craftsmanship
  {
    category: "General & Craftsmanship",
    id: "gen-1",
    question: "How are Amish Built Cabins and modular homes constructed?",
    answer:
      "Our cabins and modular homes are built indoors in climate-controlled American facilities using quality structural lumber, heavy-gauge fasteners, and precision joinery. Building indoors protects materials from weather exposure and ensures consistent quality from framing to interior trim.",
  },
  {
    category: "General & Craftsmanship",
    id: "gen-2",
    question: "What is the difference between a modular home, prefab cabin, and tiny home?",
    answer:
      "Modular homes are built in sections to state and local IRC residential building codes and permanently set on a foundation. Prefab cabins and tiny homes offer compact, turnkey living spaces ideal for vacation retreats, guest houses, ADUs, or full-time minimalist living.",
  },
  {
    category: "General & Craftsmanship",
    id: "gen-3",
    question: "Are Amish Built Cabins designed for year-round, four-season living?",
    answer:
      "Yes. Our modular homes, cabins, barndominiums, and ADUs are engineered for four-season residential comfort with high R-value insulation packages, energy-efficient double-pane windows, durable metal or architectural shingle roofing, and full HVAC systems.",
  },

  // Site Prep & Delivery
  {
    category: "Site Prep & Delivery",
    id: "inst-1",
    question: "What type of foundation do I need before delivery?",
    answer:
      "Foundation requirements depend on the model and local building codes. Smaller cabins and tiny homes often sit on a compacted gravel pad or concrete slab, while full-size modular homes are typically set on a poured concrete slab, crawlspace, or full basement foundation.",
  },
  {
    category: "Site Prep & Delivery",
    id: "inst-2",
    question: "Do you deliver nationwide across the United States?",
    answer:
      "Yes. Amish Built Cabins coordinates nationwide freight delivery and crane setting across the continental United States. Before delivery, our logistics team reviews your property access, driveway width, and utility staging so setup goes smoothly.",
  },
  {
    category: "Site Prep & Delivery",
    id: "inst-3",
    question: "How long does on-site setup take once delivered?",
    answer:
      "Turnkey cabins and tiny homes are typically positioned and leveled in a single day. Multi-section modular homes are crane-set onto your prepared foundation within 1 to 3 business days, followed by final utility hookups and interior finish work.",
  },

  // Customization & Floor Plans
  {
    category: "Customization & Floor Plans",
    id: "air-1",
    question: "Can I customize the layout, finishes, or porch on my cabin or home?",
    answer:
      "Absolutely. You can personalize bedroom and bathroom layouts, kitchen cabinetry, flooring, exterior siding, metal roofing colors, wrap-around porches, and off-grid solar or backup power options to fit your property and lifestyle.",
  },
  {
    category: "Customization & Floor Plans",
    id: "air-2",
    question: "Can I submit my own floor plan or purchase construction blueprints?",
    answer:
      "Yes. You can browse our Floor Plan Store for ready-to-build architectural blueprints or upload your own floor plan sketch or CAD file for a custom Amish Built Cabins estimate.",
  },

  // Permits & Zoning
  {
    category: "Permits & Zoning",
    id: "perm-1",
    question: "Do I need a building permit for a cabin, ADU, or modular home?",
    answer:
      "Permit and zoning rules vary by county and municipality. Most full-time residential homes and ADUs require local building permits and site approval. Our team provides floor plans and structural documentation to assist you with local permitting.",
  },
  {
    category: "Permits & Zoning",
    id: "perm-2",
    question: "Do you supply engineered architectural drawings for local building departments?",
    answer:
      "Yes. We provide detailed floor plans and can coordinate state-stamped engineering drawings tailored to your local snow load, wind load, and residential building code requirements.",
  },

  // Pricing & Financing
  {
    category: "Pricing & Financing",
    id: "price-1",
    question: "What is the starting price for an Amish Built Cabin or modular home?",
    answer:
      "Compact cabins, tiny homes, and house kits start around $35,000–$65,000, while turnkey modular homes, prefab homes, and barndominiums range from $85,000 to $350,000+ depending on square footage, finish tier, and delivery distance.",
  },
  {
    category: "Pricing & Financing",
    id: "price-2",
    question: "What financing options are available?",
    answer:
      "We work with nationwide lending partners offering modular construction-to-permanent mortgages, chattel and personal home loans, and home equity financing with competitive fixed rates and flexible repayment terms.",
  },
];

const CATEGORIES = [
  "All Categories",
  "General & Craftsmanship",
  "Site Prep & Delivery",
  "Customization & Floor Plans",
  "Permits & Zoning",
  "Pricing & Financing",
];

export default function FaqsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaq, setOpenFaq] = useState<string | null>("gen-1");
  const [faqsList, setFaqsList] = useState<CategorizedFaq[]>(EXTENDED_FAQS);

  useEffect(() => {
    fetch("/api/bombshelter/faqs")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          const legacyRe = /bomb\s*shelter|bunker|overpressure|\bnbc\b|fallout|blast|ballistic|subterranean/i;
          const cleanItems = json.data.filter(
            (item: any) => !legacyRe.test(`${item.question || ""} ${item.answer || ""}`)
          );
          if (cleanItems.length === 0) return;

          const dynamicList: CategorizedFaq[] = cleanItems.map((item: any) => {
            const rawCat = item.category || "";
            const q = String(item.question || "").toLowerCase();
            let category = rawCat;
            if (!category || category === "General" || category === "Engineering" || category === "Pricing" || category === "Installation" || category === "Permits") {
              if (rawCat === "Pricing" || q.includes("price") || q.includes("cost") || q.includes("financ")) {
                category = "Pricing & Financing";
              } else if (rawCat === "Permits" || q.includes("permit") || q.includes("zoning") || q.includes("code")) {
                category = "Permits & Zoning";
              } else if (q.includes("custom") || q.includes("floor") || q.includes("layout") || q.includes("plan")) {
                category = "Customization & Floor Plans";
              } else if (rawCat === "Installation" || q.includes("install") || q.includes("foundation") || q.includes("delivery")) {
                category = "Site Prep & Delivery";
              } else {
                category = "General & Craftsmanship";
              }
            }
            return {
              category,
              id: item.id,
              question: String(item.question || "").replace(/BombShelters?\.com|BombShelters/gi, "Amish Built Cabins"),
              answer: String(item.answer || "").replace(/BombShelters?\.com|BombShelters/gi, "Amish Built Cabins"),
            };
          });
          setFaqsList(dynamicList);
        }
      })
      .catch(() => {});
  }, []);

  const filteredFaqs = useMemo(() => {
    return faqsList.filter((faq) => {
      const matchesCat =
        selectedCategory === "All Categories" || faq.category === selectedCategory;
      const matchesSearch =
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery, faqsList]);

  return (
    <>
      <SubPageHeader
        badge="KNOWLEDGE BASE"
        title="FREQUENTLY ASKED"
        highlight="QUESTIONS"
        description="Clear answers covering Amish Built Cabins craftsmanship, modular home delivery, foundations, customization, permits, and financing."
        breadcrumbs={[{ label: "FAQs" }]}
      />

      <section className="bg-paper text-[#10263c] py-16">
        <div className="site-container">
          {/* Search Bar & Category Filters */}
          <div className="max-w-3xl mx-auto mb-12 space-y-6">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions (e.g. modular homes, delivery, cost, permits, financing)..."
                className="w-full text-sm sm:text-base px-4 py-3.5 pl-11 rounded-lg border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-2 focus:ring-[#996909]/20 shadow-sm"
              />
              <Search className="w-5 h-5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-black"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#10263c] text-white shadow"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Accordion List */}
          <div className="max-w-3xl mx-auto space-y-3">
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-12 p-6 rounded-lg bg-gray-50 border border-gray-200">
                <HelpCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <h4 className="font-display font-bold text-base text-gray-700">No questions matched your search</h4>
                <p className="text-xs text-gray-500 mt-1">Try searching a different term or reset your category filter.</p>
                <button
                  onClick={() => {
                    setSelectedCategory("All Categories");
                    setSearchQuery("");
                  }}
                  className="mt-4 px-4 py-2 text-xs font-semibold rounded bg-[#996909] text-white"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openFaq === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-lg border border-gray-200 overflow-hidden transition-all duration-200"
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                      className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-4 bg-gray-50 hover:bg-gray-100/80 transition-colors"
                    >
                      <span className="font-display font-bold text-sm sm:text-base text-[#10263c]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-500 shrink-0 transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#996909]" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="p-4 sm:p-5 bg-white border-t border-gray-100 text-xs sm:text-sm text-gray-700 leading-relaxed">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Still Have Questions Box */}
          <div className="max-w-3xl mx-auto mt-12 p-6 rounded-xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-display font-bold text-base text-[#10263c]">
                Have a specific site engineering question?
              </h4>
              <p className="text-xs text-gray-600 mt-0.5">
                Our Amish Built Cabins home specialists are available to review your project plans directly.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="tel:+18125954033"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-gray-300 font-display font-bold text-xs hover:border-black transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#996909]" />
                <span>812-595-4033</span>
              </a>
              <Button asLink href="/contact" size="sm">
                <span>Ask an Engineer</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}

