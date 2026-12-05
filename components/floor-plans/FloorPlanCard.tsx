"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Maximize2,
  Bed,
  Bath,
  CheckCircle2,
  Layers,
  ArrowRight,
  Download,
  Share2,
  Check,
  ShoppingBag,
  ExternalLink,
} from "lucide-react";
import { FloorPlanItem } from "@/lib/floorPlansStore";
import { ShareButton } from "@/components/ui/ShareButton";
import { FloorPlanCheckoutModal } from "./FloorPlanCheckoutModal";

interface FloorPlanCardProps {
  plan: FloorPlanItem;
}

export function FloorPlanCard({ plan }: FloorPlanCardProps) {
  const [isCopied, setIsCopied] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const planId = plan.slug || plan.id;
  const planUrl = `/floor-plans/${planId}`;
  const bedrooms = Number(plan.bedrooms ?? 2);
  const bathrooms = Number(plan.bathrooms ?? 1);
  const sqft = Number(plan.squareFeet ?? plan.square_feet ?? plan.sqft ?? 900);
  const stories = Number(plan.stories ?? 1);
  const dimensions = plan.dimensions || "26x36 ft";
  const displayPrice = plan.salePrice ?? plan.sale_price ?? plan.price ?? 495;

  const shareItem = {
    title: plan.title || plan.name,
    description: plan.tagline || plan.description || plan.desc,
    url: typeof window !== "undefined" ? `${window.location.origin}${planUrl}` : planUrl,
    image: plan.previewImage || plan.preview_image || plan.imageUrl,
    category: plan.category,
    price: `$${displayPrice}`,
  };

  const handleQuickCopy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (typeof window !== "undefined") {
      const fullUrl = `${window.location.origin}${planUrl}`;
      navigator.clipboard.writeText(fullUrl);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  return (
    <>
      <div className="relative flex flex-col bg-white rounded-xl overflow-hidden border border-[#e5e7eb] hover:border-[#47634a]/60 shadow-[0_10px_30px_rgba(0,0,0,0.06)] hover:shadow-[0_20px_45px_rgba(130,88,12,0.12)] hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer">
        {/* Top Image Container (Linked) */}
        <Link
          href={planUrl}
          className="relative z-20 block aspect-[16/11] w-full overflow-hidden bg-white border-b border-gray-100 p-3"
        >
          <div className="relative w-full h-full flex items-center justify-center">
            <Image
              src={
                plan.previewImage ||
                plan.preview_image ||
                plan.imageUrl ||
                "https://images.unsplash.com/photo-1510798831971-661eb04b3739?q=80&w=1200&auto=format&fit=crop"
              }
              alt={plan.title || plan.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-contain p-1.5 group-hover:scale-105 transition-transform duration-500 ease-out"
            />
          </div>

          {/* Top Overlays */}
          <div className="absolute top-3.5 left-3.5 z-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#202b22]/90 text-white border border-white/10 shadow-sm backdrop-blur-md">
              {plan.category || "Cabins"}
            </span>
          </div>

          <div className="absolute top-3.5 right-3.5 z-10">
            <ShareButton
              item={shareItem}
              variant="icon"
              buttonTitle={`Share ${plan.title || plan.name}`}
              className="w-9 h-9 rounded-full bg-white/95 text-[#202b22] hover:bg-[#47634a] hover:text-white shadow-sm backdrop-blur-sm flex items-center justify-center transition-all cursor-pointer"
            />
          </div>
        </Link>

        {/* Card Body */}
        <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            {/* Title */}
            <h3 className="font-sans font-black text-xl sm:text-2xl text-[#202b22] tracking-tight line-clamp-1 group-hover:text-[#47634a] transition-colors">
              <Link href={planUrl} className="after:absolute after:inset-0 after:z-10 focus:outline-none">
                {plan.title || plan.name}
              </Link>
            </h3>

            {/* Specs Strip (Cleanly placed in card body, zero image obstruction) */}
            <div className="flex items-center gap-3 text-xs text-gray-600 font-medium py-0.5">
              <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                <Maximize2 className="w-3.5 h-3.5 text-[#47634a]" />
                <span>{sqft} sqft</span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                <Bed className="w-3.5 h-3.5 text-[#47634a]" />
                <span>{bedrooms} Bed</span>
              </span>
              <span className="text-gray-300">•</span>
              <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                <Bath className="w-3.5 h-3.5 text-[#47634a]" />
                <span>{bathrooms} Bath</span>
              </span>
            </div>

            {/* Subtitle / Tagline */}
            <p className="text-xs sm:text-sm text-gray-500 font-normal line-clamp-2 leading-relaxed">
              {plan.tagline ||
                plan.description ||
                plan.desc ||
                "Scandinavian-Inspired Modern A-Frame Cabin Blueprint Kit"}
            </p>
          </div>

          {/* Key Deliverables & Dimensions */}
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{plan.fileFormat || plan.file_format || "Instant CAD + Stamped PDF Blueprints"}</span>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Layers className="w-4 h-4 text-gray-400 shrink-0" />
              <span>
                Dimensions: {dimensions} • {stories} Story
              </span>
            </div>
          </div>

          {/* Bottom Price & Action Buttons */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3 relative z-20">
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono">
                COMPLETE PLAN SET
              </div>
              <div className="font-bold text-2xl sm:text-3xl text-[#202b22] tracking-tight font-sans">
                ${displayPrice}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={planUrl}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gray-100 hover:bg-[#202b22] hover:text-white text-[#202b22] text-xs font-bold transition-all cursor-pointer"
              >
                <span>Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                href={`/quote?model=${encodeURIComponent(plan.slug || plan.id)}`}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl gold-finish text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                Quote
              </Link>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-gray-200 hover:border-[#47634a] text-gray-700 text-xs font-bold transition-all cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Buy</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <FloorPlanCheckoutModal
        plan={plan}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}

