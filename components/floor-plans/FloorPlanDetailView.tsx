"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Share2,
  CheckCircle2,
  Download,
  ShoppingBag,
  Zap,
  ShieldCheck,
  FileCheck,
  Layers,
  Sparkles,
  Compass,
  FileText,
} from "lucide-react";
import { FloorPlanItem } from "@/lib/floorPlansStore";
import { ShareButton } from "@/components/ui/ShareButton";
import { FloorPlanCard } from "./FloorPlanCard";
import { FloorPlanCheckoutModal } from "./FloorPlanCheckoutModal";

interface FloorPlanDetailViewProps {
  plan: FloorPlanItem;
  relatedPlans: FloorPlanItem[];
}

export function FloorPlanDetailView({
  plan,
  relatedPlans,
}: FloorPlanDetailViewProps) {
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);

  // Gallery images
  const defaultImages = [
    plan.previewImage ||
      plan.preview_image ||
      plan.imageUrl ||
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop",
  ];

  const gallery =
    Array.isArray(plan.gallery) && plan.gallery.length > 0
      ? plan.gallery
      : defaultImages;

  const [activeImage, setActiveImage] = useState<string>(gallery[0]);

  const featuresList =
    Array.isArray(plan.features) && plan.features.length > 0
      ? plan.features
      : [
          "Loft master bedroom with glass gable",
          "Open concept double-height great room",
          "Covered front cedar deck (120 sq ft)",
          "Energy Star R-38 thermal envelope design",
          "Engineered for 60 PSF snow load",
        ];

  const roofPitch =
    plan.specs?.["Roof Pitch"] || (plan.category === "Cabins" ? "12/12 A-Frame" : "Heavy Hardened Vault");
  const ceilingHeight =
    plan.specs?.["Ceiling Height"] || (plan.category === "Cabins" ? "18 ft Vaulted" : "9 ft Blast Clearance");
  const foundationType =
    plan.specs?.["Foundation Type"] || (plan.category === "Cabins" ? "Slab or Pier/Beam" : "Subterranean Reinforced Slab");
  const framing =
    plan.specs?.["Framing"] || (plan.category === "Cabins" ? "Light Gauge Steel (Cold-Formed)" : "Corrugated Blast-Hardened Steel");
  const exteriorSiding =
    plan.specs?.["Exterior Siding"] ||
    (plan.category === "Cabins" ? "Standing Seam Metal + Wood Slat Accents" : "Anti-Corrosion Coated Plate");
  const sqft = Number(plan.squareFeet ?? plan.square_feet ?? plan.sqft ?? 900);
  const bedrooms = plan.bedrooms !== undefined && plan.bedrooms !== null ? Number(plan.bedrooms) : 2;
  const bathrooms = plan.bathrooms !== undefined && plan.bathrooms !== null ? Number(plan.bathrooms) : 1;
  const stories = Number(plan.stories ?? 2);
  const dimensions = plan.dimensions || "26x36 ft";
  const displayPrice = plan.salePrice ?? plan.sale_price ?? plan.price ?? 395;
  const regularPrice = plan.price ?? 495;
  const discountPercent =
    regularPrice > displayPrice
      ? Math.round(((regularPrice - displayPrice) / regularPrice) * 100)
      : null;

  const shareItem = {
    title: plan.title || plan.name,
    description: plan.tagline || plan.description || plan.desc,
    url: typeof window !== "undefined" ? window.location.href : `/floor-plans/${plan.slug || plan.id}`,
    image: activeImage,
    category: plan.category,
    price: `$${displayPrice}`,
  };

  const handleAddToCart = () => {
    setIsAddedToCart(true);
    setTimeout(() => setIsAddedToCart(false), 3000);
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#202b22] pb-24">
      {/* Top Header / Back Bar */}
      <div className="bg-white border-b border-[#e5e7eb] sticky top-14 sm:top-16 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <Link
            href="/floor-plans"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#4b5563] hover:text-[#47634a] transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            <span>Back to Floor Plan Catalog</span>
          </Link>

          <ShareButton
            item={shareItem}
            variant="outline"
            label="Share Plan"
            buttonTitle={`Share ${plan.title || plan.name}`}
            className="gap-1.5 px-3.5 py-1.5 rounded-xl bg-white hover:bg-gray-50 text-[#202b22] text-xs font-bold shadow-xs cursor-pointer transition-all border border-[#e5e7eb]"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column (7 Columns) */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            {/* Main Image Viewer */}
            <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-gray-900 shadow-xl border border-gray-200">
              <Image
                src={activeImage}
                alt={plan.title || plan.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 60vw"
                className="object-cover"
              />

              {/* Badges on Top Left */}
              <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                <span className="px-3.5 py-1 bg-[#202b22]/90 backdrop-blur-md text-white text-xs font-extrabold uppercase tracking-wider rounded-full shadow-md border border-white/10">
                  {plan.category || "Cabins"}
                </span>
                {discountPercent && (
                  <span className="px-3 py-1 bg-[#47634a] text-white text-xs font-black rounded-full shadow-md">
                    Save {discountPercent}%
                  </span>
                )}
              </div>

              {/* Share Icon on Top Right */}
              <div className="absolute top-4 right-4 z-10">
                <ShareButton
                  item={shareItem}
                  variant="icon"
                  buttonTitle={`Share ${plan.title || plan.name}`}
                  className="w-9 h-9 rounded-full bg-white/95 hover:bg-white text-[#202b22] hover:text-[#47634a] backdrop-blur-md border border-white/70 shadow-md flex items-center justify-center transition-all cursor-pointer"
                />
              </div>
            </div>

            {/* Thumbnail Carousel */}
            {gallery.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {gallery.map((img, idx) => {
                  const isCurrent = activeImage === img;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`relative w-24 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        isCurrent
                          ? "border-[#47634a] ring-2 ring-[#47634a]/30 shadow-md"
                          : "border-gray-200 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={img}
                        alt={`${plan.title || plan.name} view ${idx + 1}`}
                        fill
                        className="object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Architectural Overview Card */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-xs space-y-4">
              <h2 className="text-xl sm:text-2xl font-black text-[#202b22] tracking-tight">
                Architectural Overview
              </h2>
              <div className="text-sm sm:text-base text-[#374151] leading-relaxed whitespace-pre-line">
                {plan.description ||
                  plan.desc ||
                  "A high-performance modern blueprint package optimized for sloped terrain, snowy climates, and rapid steel framing assembly. Includes complete foundation engineering, structural steel framing layouts, electrical blueprints, and plumbing riser diagrams."}
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
                  Design Highlights:
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-medium text-[#374151]">
                  {featuresList.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Complete Construction Drawings Included Card */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-xs space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 text-[#47634a] border border-orange-200/60 flex items-center justify-center font-bold shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-[#202b22]">
                    Complete Construction Drawings Included
                  </h2>
                  <p className="text-xs text-gray-500">
                    Format: {plan.fileFormat || "PDF + CAD (DWG)"} • Single-Build Licensed
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#202b22]">
                      Architectural CAD Drawings (.DWG)
                    </div>
                    <div className="text-[11px] text-gray-500">
                      1/4” architectural scale &amp; vector CAD layers
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#202b22]">
                      Print-Ready Vector PDF (24x36 Arch D)
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Dimensioned architectural floor plan &amp; elevations
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#202b22]">
                      Foundation &amp; Anchor Bolt Engineering Details
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Engineered slab, crawlspace or pier/beam schedule
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#202b22]">
                      Structural Steel Framing &amp; Truss Layouts
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Cold-formed steel stud spacing &amp; roof truss load sheets
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#202b22]">
                      Electrical, Mechanical &amp; Plumbing Schematics
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Riser diagrams, fixture rough-in &amp; HVAC duct manifolds
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-gray-50/80 border border-gray-100 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-bold text-[#202b22]">
                      Bill of Materials &amp; Takeoff Schedule
                    </div>
                    <div className="text-[11px] text-gray-500">
                      Comprehensive material schedule for accurate builder estimates
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Engineering Specifications Card */}
            <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 shadow-xs space-y-4">
              <h2 className="text-lg font-black text-[#202b22]">
                Engineering Specifications
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Square Footage
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{sqft} Sq Ft</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Dimensions
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{dimensions}</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Stories
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{stories} Story</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Bed / Bath
                  </div>
                  <div className="text-sm font-black text-[#202b22]">
                    {bedrooms} Bed / {bathrooms} Bath
                  </div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Roof Pitch
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{roofPitch}</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Ceiling Height
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{ceilingHeight}</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Foundation Type
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{foundationType}</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Framing
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{framing}</div>
                </div>

                <div className="p-3.5 bg-gray-50/80 border border-gray-100 rounded-xl">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    Exterior Siding
                  </div>
                  <div className="text-sm font-black text-[#202b22]">{exteriorSiding}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (5 Columns - Sticky Card) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="sticky top-28 bg-white p-6 sm:p-8 rounded-xl border-2 border-gray-200 shadow-xl space-y-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 text-[#47634a] border border-orange-200/70 text-xs font-bold mb-2.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Instant Digital Delivery</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-[#202b22] leading-tight tracking-tight">
                  {plan.title || plan.name}
                </h1>
                <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                  {plan.tagline ||
                    plan.description ||
                    "Engineered Modern Steel-Framed Blueprint & Architecture Kit"}
                </p>
              </div>

              {/* Price Box */}
              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider font-mono">
                    Full Builder Plan Set
                  </div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className="text-3xl font-black text-[#202b22]">${displayPrice}</span>
                    {plan.salePrice && (
                      <span className="text-base line-through text-gray-400 font-semibold">
                        ${regularPrice}
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
                    Ready to Build
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(true)}
                  className="w-full py-4 px-6 rounded-xl gold-finish font-black text-base shadow-xl shadow-red-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <Download className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                  <span>Buy Floor Plan &amp; Download Now</span>
                </button>

                <Link
                  href={`/quote?model=${encodeURIComponent(plan.slug || plan.id)}`}
                  className="w-full py-3.5 px-6 rounded-xl border-2 border-[#202b22] bg-[#202b22] hover:bg-black text-white font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <FileText className="w-4 h-4 text-[#47634a]" />
                  <span>Request Custom Build Quote</span>
                </Link>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="w-full py-3 px-6 rounded-xl border border-gray-300 hover:border-gray-800 bg-white hover:bg-gray-50 text-[#202b22] font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <ShoppingBag className="w-4 h-4 text-gray-500" />
                  <span>{isAddedToCart ? "Added to Plan Set Cart!" : "Add to Cart"}</span>
                </button>

                <ShareButton
                  variant="outline"
                  label="Share This Floor Plan"
                  buttonTitle={`Share ${plan.title || plan.name}`}
                  item={shareItem}
                  className="w-full py-2.5 px-3.5 text-xs font-bold rounded-xl border border-gray-200 hover:border-[#47634a] hover:text-[#47634a] cursor-pointer transition-all flex items-center justify-center"
                />
              </div>

              {/* Trust Bullet List */}
              <div className="space-y-2.5 pt-2 text-xs text-[#4b5563]">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#47634a] shrink-0" />
                  <span>Instant access to ZIP file with full PDF &amp; CAD sets</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Verified engineering calculations matching 2026 IBC</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>Single-build license included with purchase</span>
                </div>
              </div>

              {/* Prefab Turnkey Construction Callout Box */}
              <div className="p-5 rounded-xl bg-[#202b22] text-white space-y-2.5 border border-white/10 shadow-lg">
                <div className="text-xs font-black text-[#47634a] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#47634a]" />
                  <span>Need Factory Prefab Construction?</span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">
                  Have this exact plan manufactured in our factory and delivered turnkey to your site.
                </p>
                <Link
                  href={`/quote?model=${encodeURIComponent(plan.slug || plan.id)}&package=turnkey_delivery`}
                  className="inline-block text-xs font-bold text-white bg-[#47634a] hover:bg-[#425c44] px-4 py-2 rounded-xl transition-all cursor-pointer shadow-md shadow-red-600/30"
                >
                  Configure Turnkey Delivery Quote →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Other Engineered Floor Plans */}
        {relatedPlans.length > 0 && (
          <div className="mt-20 pt-12 border-t border-gray-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-[#47634a] font-mono">
                  MORE DESIGNS
                </span>
                <h3 className="font-sans font-black text-2xl sm:text-3xl text-[#202b22] tracking-tight">
                  Other Engineered Floor Plans
                </h3>
              </div>
              <Link
                href="/floor-plans"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#47634a] hover:text-[#425c44] hover:underline"
              >
                <span>View All Blueprints</span>
                <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedPlans.map((other) => (
                <FloorPlanCard key={other.id || other.slug} plan={other} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Checkout Modal */}
      <FloorPlanCheckoutModal
        plan={plan}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
      />
    </div>
  );
}
