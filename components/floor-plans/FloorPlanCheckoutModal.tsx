"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  X,
  Lock,
  Download,
  CheckCircle2,
} from "lucide-react";
import { FloorPlanItem } from "@/lib/floorPlansStore";

interface FloorPlanCheckoutModalProps {
  plan: FloorPlanItem;
  isOpen: boolean;
  onClose: () => void;
}

export function FloorPlanCheckoutModal({
  plan,
  isOpen,
  onClose,
}: FloorPlanCheckoutModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    zip: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const displayPrice = plan.salePrice ?? plan.sale_price ?? plan.price ?? 495;
  const originalPrice = plan.price ?? 495;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.name.trim() || !formData.email.trim()) {
      setErrorMessage("Please enter your name and email address so we can contact you.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch("/api/bombshelter/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: formData.name,
          customer_email: formData.email,
          customer_phone: formData.phone || undefined,
          delivery_zip: formData.zip || undefined,
          product_name: plan.title || plan.name,
          plan_slug: plan.slug || plan.id,
          total_amount: Number(displayPrice) > 0 ? Number(displayPrice) : 1,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.reference) {
        throw new Error(data.message || "Failed to submit your request. Please try again.");
      }

      setOrderId(String(data.reference));
      setIsCompleted(true);
    } catch (err: any) {
      setErrorMessage(err?.message || "Failed to submit your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-200 max-w-xl w-full overflow-hidden flex flex-col max-h-[92vh] animate-scaleUp">
        {/* Modal Header */}
        <div className="bg-[#202b22] text-white p-6 relative flex items-center justify-between border-b border-[#2a2d31]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#47634a] flex items-center justify-center text-white font-bold shrink-0 shadow-md shadow-red-600/30">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">Blueprint Kit Request</h2>
              <p className="text-xs text-gray-400">
                Official single-build license with verified CAD &amp; engineering specs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Plan Info Card */}
          <div className="flex gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-200 items-center">
            <div className="relative w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-gray-900">
              <Image
                src={
                  plan.previewImage ||
                  plan.imageUrl ||
                  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?q=80&w=1200&auto=format&fit=crop"
                }
                alt={plan.title || plan.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#47634a] font-mono">
                {plan.category || "Bomb Shelters"}
              </span>
              <h3 className="font-sans font-black text-base text-[#202b22] truncate">
                {plan.title || plan.name}
              </h3>
              <p className="text-xs text-gray-500 truncate">
                {plan.fileFormat || "PDF + CAD (DWG)"}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-lg font-black text-[#202b22]">${displayPrice}</div>
              {plan.salePrice && (
                <div className="text-xs line-through text-gray-400">${originalPrice}</div>
              )}
            </div>
          </div>

          {!isCompleted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. John Miller"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-red-600/20 focus:border-[#47634a] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="john@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-red-600/20 focus:border-[#47634a] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="(555) 000-0000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-red-600/20 focus:border-[#47634a] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Project / Delivery Zip Code
                  </label>
                  <input
                    type="text"
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                    placeholder="e.g. 80424"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-red-600/20 focus:border-[#47634a] outline-none"
                  />
                </div>
              </div>

              {/* Trust badges */}
              <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-2 text-xs text-gray-600">
                <div className="flex items-center gap-2 font-medium">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>No payment is taken now. Our team will follow up to complete your order.</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#47634a] shrink-0" />
                  <span>Full CAD DWG layers, stamped PDF elevations &amp; structural schedule</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 rounded-2xl gold-finish font-black text-sm sm:text-base shadow-xl shadow-red-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Processing Checkout...</span>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    <span>Request Plan Kit (${displayPrice})</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-sans font-black text-2xl text-[#202b22]">
                  Request Received
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  Reference: <strong className="font-mono text-gray-800">{orderId}</strong>
                </p>
                <p className="text-xs text-gray-600 mt-2">
                  No payment has been taken. Our team will contact you at{" "}
                  <strong>{formData.email}</strong> to complete your purchase and send your plan
                  files.
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 px-6 rounded-2xl bg-[#202b22] hover:bg-black text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

