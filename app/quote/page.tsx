"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Send,
  Phone,
  Layers,
  ChevronDown,
  Check,
  Home,
  Shield,
  Clock,
  MapPin,
  Lock,
} from "lucide-react";
import { SubPageHeader } from "@/components/ui/SubPageHeader";
import { CtaBanner } from "@/components/ui/CtaBanner";

interface ModelChoice {
  id: string;
  name: string;
  category: string;
  basePrice: number;
  sqft: number;
  capacity: string;
  desc: string;
  dimensions?: string;
  previewImage?: string;
}

const DEFAULT_MODEL_CHOICES: ModelChoice[] = [
  {
    id: "standard-bomb-1",
    name: "Standard Subterranean Bomb Shelter",
    category: "Bomb Shelters",
    basePrice: 49900,
    sqft: 200,
    capacity: "6-8 Occupants",
    desc: "ASTM A36 corrugated steel shell with Swiss NBC air filtration.",
    previewImage: "/images/models/standard-bomb.jpg",
  },
  {
    id: "storm-safe-1",
    name: "Residential EF5 Storm Shelter",
    category: "Storm Shelters",
    basePrice: 14900,
    sqft: 80,
    capacity: "4-6 Occupants",
    desc: "FEMA P-320 compliant above or below ground storm shelter.",
    previewImage: "/images/models/storm-safe.jpg",
  },
  {
    id: "safe-room-1",
    name: "Interior Ballistic Safe Room",
    category: "Safe Rooms",
    basePrice: 24900,
    sqft: 120,
    capacity: "4-6 Occupants",
    desc: "Level 4 ballistic panic room with biometric secure entrance.",
    previewImage: "/images/models/safe-room.jpg",
  },
  {
    id: "luxury-bunker-1",
    name: "Luxury Subterranean Estate Bunker",
    category: "Luxury Bunkers",
    basePrice: 199900,
    sqft: 1200,
    capacity: "8-16 Occupants",
    desc: "Autonomous multi-room bunker with kitchen & living suites.",
    previewImage: "/images/models/luxury-bunker.jpg",
  },
  {
    id: "steel-cabin-1",
    name: "Resilient Modular Steel Cabin",
    category: "Cabins",
    basePrice: 89900,
    sqft: 650,
    capacity: "Family Living",
    desc: "Class-A fire-resistant steel exterior with solar microgrid.",
    previewImage: "/images/models/steel-cabin.jpg",
  },
  {
    id: "steel-barndo-1",
    name: "Hardened Steel Barndominium",
    category: "Barndominiums",
    basePrice: 129000,
    sqft: 1600,
    capacity: "Residential Estate",
    desc: "Engineered rigid steel framing with integrated underground safe room.",
    previewImage: "/images/models/barndominium.jpg",
  },
];

interface AddonOption {
  id: string;
  name: string;
  price: number;
  desc: string;
}

const DEFAULT_ADDON_OPTIONS: AddonOption[] = [
  {
    id: "emp-shielding",
    name: "EMP Hardening (MIL-STD-188-125)",
    price: 6500,
    desc: "Shields internal inverters and battery electronics from electromagnetic pulses.",
  },
  {
    id: "solar-lifepo4",
    name: "Autonomous Solar & 15kWh LiFePO4 Array",
    price: 14500,
    desc: "Off-grid subterranean power autonomy with concealed surface collectors.",
  },
  {
    id: "decon-airlock",
    name: "Decontamination Airlock & Pressure Shower",
    price: 8500,
    desc: "Airtight airlock chamber for chemical and biological wash-down.",
  },
  {
    id: "escape-hatch",
    name: "Secondary Hydraulic Escape Hatch",
    price: 5200,
    desc: "Concealed 50-foot escape tunnel with disguised hydraulic surface exit.",
  },
  {
    id: "hydroponic-garden",
    name: "Automated Vertical Hydroponics Unit",
    price: 6800,
    desc: "Full-spectrum LED hydroponic rack for continuous fresh food production.",
  },
];

export default function QuotePage() {
  const [modelChoices, setModelChoices] = useState<ModelChoice[]>(DEFAULT_MODEL_CHOICES);
  const [addonOptions, setAddonOptions] = useState<AddonOption[]>(DEFAULT_ADDON_OPTIONS);
  const [selectedModel, setSelectedModel] = useState<ModelChoice>(DEFAULT_MODEL_CHOICES[0]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [orderId, setOrderId] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    state: "",
    timeline: "Immediate (30-60 Days)",
    propertyType: "Private Rural Acreage",
    notes: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedModel = params.get("model") || params.get("plan");

    // 1. Load live pricing rules
    fetch("/api/bombshelter/pricing")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const upgradeRules = json.data.filter(
            (r: any) => r.category === "UPGRADE" && r.is_active !== false && Number(r.base_rate) > 0
          );
          if (upgradeRules.length > 0) {
            const dynamicAddons: AddonOption[] = upgradeRules.map((r: any) => ({
              id: r.code || r.id,
              name: r.label || r.name || r.code,
              price: Number(r.base_rate),
              desc: r.description || "Engineered defense & life-support upgrade module.",
            }));
            const merged = [...dynamicAddons];
            for (const def of DEFAULT_ADDON_OPTIONS) {
              if (!merged.some((m) => m.id === def.id || m.name === def.name)) {
                merged.push(def);
              }
            }
            setAddonOptions(merged);
          }
        }
      })
      .catch(() => {});

    // 2. Fetch full catalog to populate models list and resolve requested model
    Promise.all([
      fetch("/api/bombshelter/products").then((r) => r.json()).catch(() => ({ data: [] })),
      fetch("/api/bombshelter/floor-plans").then((r) => r.json()).catch(() => ({ data: [] })),
    ]).then(([productsJson, plansJson]) => {
      const fetchedChoices: ModelChoice[] = [];

      // Add products
      if (productsJson.success && Array.isArray(productsJson.data)) {
        for (const p of productsJson.data) {
          fetchedChoices.push({
            id: p.id || p.slug,
            name: p.name || p.title,
            category: p.category || "Bomb Shelters",
            basePrice: Number(p.rawPrice || p.startingPrice || 49900),
            sqft: Number(p.sqft || 300),
            capacity: p.capacity || p.specs || "Custom Occupancy",
            desc: (p.description || "")
              .replace(/<[^>]*>?/gm, " ")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 110) || "Custom engineered steel structure.",
            previewImage: p.imageUrl || (Array.isArray(p.images) ? p.images[0] : undefined),
          });
        }
      }

      // Add floor plans
      if (plansJson.success && Array.isArray(plansJson.data)) {
        for (const plan of plansJson.data) {
          fetchedChoices.push({
            id: plan.slug || plan.id,
            name: plan.title || plan.name,
            category: plan.category || "Floor Plans",
            basePrice: Number(plan.sale_price ?? plan.salePrice ?? plan.price ?? 75000),
            sqft: Number(plan.square_feet || plan.squareFeet || plan.sqft || 600),
            capacity: `${plan.bedrooms || 2} Bed / ${plan.bathrooms || 1} Bath`,
            dimensions: plan.dimensions || "Custom Layout",
            desc: plan.tagline || plan.description || "Architectural CAD + Blueprint Package",
            previewImage: plan.preview_image || plan.imageUrl || plan.previewImage,
          });
        }
      }

      // Combine with defaults ensuring no duplicate IDs
      const combined = [...fetchedChoices];
      for (const def of DEFAULT_MODEL_CHOICES) {
        if (!combined.some((c) => c.id.toLowerCase() === def.id.toLowerCase())) {
          combined.push(def);
        }
      }

      if (combined.length > 0) {
        setModelChoices(combined);
      }

      // Match requested model if passed
      if (requestedModel) {
        const norm = requestedModel.toLowerCase().trim();
        const normNoPrefix = norm.replace(/^the-/, "");
        const matched = combined.find(
          (m) =>
            m.id.toLowerCase() === norm ||
            m.id.toLowerCase().replace(/^the-/, "") === normNoPrefix ||
            m.name.toLowerCase().includes(norm) ||
            m.name.toLowerCase().includes(normNoPrefix)
        );

        if (matched) {
          setSelectedModel(matched);
        } else {
          // If not in catalog list, query single product endpoint
          fetch(`/api/bombshelter/products/${encodeURIComponent(requestedModel)}`)
            .then((res) => res.json())
            .then((data) => {
              if (data.success && data.data) {
                const p = data.data;
                const newModel: ModelChoice = {
                  id: p.id || p.slug || requestedModel,
                  name: p.name || p.title,
                  category: p.category || "Bomb Shelters",
                  basePrice: Number(p.rawPrice || p.startingPrice || 49900),
                  sqft: Number(p.sqft || 300),
                  capacity: p.capacity || p.specs || "Custom Occupancy",
                  desc: (p.description || "").replace(/<[^>]*>?/gm, " ").trim().slice(0, 110),
                  previewImage: p.imageUrl || (Array.isArray(p.images) ? p.images[0] : undefined),
                };
                setModelChoices((prev) => [newModel, ...prev]);
                setSelectedModel(newModel);
              }
            })
            .catch(() => {});
        }
      }
    });
  }, []);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  const addonsTotal = selectedAddons.reduce((sum, id) => {
    const addon = addonOptions.find((a) => a.id === id);
    return sum + (addon?.price || 0);
  }, 0);

  const totalEstimate = selectedModel.basePrice + addonsTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const selectedAddonLabels = selectedAddons
      .map((id) => addonOptions.find((a) => a.id === id)?.name || id)
      .filter(Boolean);

    try {
      // Primary: Submit Quotation (which also creates lead in CRM)
      const res = await fetch("/api/bombshelter/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: formData.name.trim(),
          customer_email: formData.email.trim(),
          customer_phone: formData.phone.trim(),
          model_name: selectedModel.name,
          category: selectedModel.category,
          sq_ft: selectedModel.sqft > 0 ? selectedModel.sqft : undefined,
          estimated_amount: totalEstimate > 0 ? totalEstimate : selectedModel.basePrice || 49900,
          specifications: {
            model_id: selectedModel.id,
            location_destination: formData.state,
            timeline: formData.timeline,
            property_type: formData.propertyType,
            selected_addons: selectedAddonLabels,
            notes: formData.notes,
          },
          notes: `Location: ${formData.state}. Timeline: ${formData.timeline}. Property: ${formData.propertyType}. Selected Addons: ${selectedAddonLabels.join(", ") || "None"}. Notes: ${formData.notes || "None"}`,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        // Fallback: Save directly to Leads endpoint if quotation validation failed
        const leadRes = await fetch("/api/bombshelter/leads", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            location: formData.state.trim(),
            project_type: `${selectedModel.name} Quote Request`,
            budget: `$${totalEstimate.toLocaleString("en-US")}`,
            enquiry_details: `Turnkey Quote Request for ${selectedModel.name} (${selectedModel.category}). Timeline: ${formData.timeline}. Property: ${formData.propertyType}. Addons: ${selectedAddonLabels.join(", ") || "None"}. Notes: ${formData.notes || "None"}`,
            notes: `Delivery Location: ${formData.state}. Timeline: ${formData.timeline}.`,
          }),
        });
        const leadData = await leadRes.json().catch(() => ({}));
        if (!leadRes.ok || !leadData.success) {
          throw new Error(data.message || leadData.message || "Failed to submit quote request.");
        }
      }

      const refNumber =
        data.data?.quotation_number ||
        data.data?.id ||
        `BSQ-${Math.floor(100000 + Math.random() * 900000)}`;

      setOrderId(String(refNumber));
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Failed to submit your quote request. Please call our engineering line.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SubPageHeader
        badge="LET?S PLAN YOUR HOME"
        title="REQUEST A CUSTOM"
        highlight="Home Quote"
        description="Tell us about your home, your plans, and your budget. Our team will help you explore options and prepare an estimate for your project."
        breadcrumbs={[
          { label: "Catalog", href: "/models" },
          { label: "Request a Quote" },
        ]}
      />

      <section className="bg-[#fcfbf9] text-[#10263c] py-12 sm:py-16">
        <div className="site-container max-w-6xl">
          {success ? (
            /* ── SUCCESS STATE ──────────────────────────────────── */
            <div className="max-w-2xl mx-auto p-8 sm:p-12 rounded-3xl bg-white border border-gray-200 shadow-xl text-center space-y-6 animate-in fade-in zoom-in-95 duration-300">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Quote Request Received
                </span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#10263c]">
                  Thank You, {formData.name}!
                </h2>
                {orderId && (
                  <p className="text-xs font-mono text-gray-500">
                    Quote Reference: <strong className="text-[#10263c] font-bold">{orderId}</strong>
                  </p>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-gray-50 border border-gray-200 text-left text-xs space-y-2.5 max-w-lg mx-auto">
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-500">Selected Model:</span>
                  <strong className="text-[#10263c] font-semibold">{selectedModel.name}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-500">Delivery Location:</span>
                  <strong className="text-[#10263c] font-semibold">{formData.state}</strong>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-200">
                  <span className="text-gray-500">Estimated Total:</span>
                  <strong className="text-[#996909] font-bold text-sm">
                    ${totalEstimate.toLocaleString("en-US")}
                  </strong>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Target Timeline:</span>
                  <strong className="text-[#10263c] font-semibold">{formData.timeline}</strong>
                </div>
              </div>

              <p className="text-xs text-gray-600 max-w-md mx-auto leading-relaxed">
                Our architectural engineering team has received your project parameters. A defense engineer will review your soil, delivery logistics, and blueprints, and contact you at <strong className="text-[#10263c]">{formData.email}</strong> and <strong className="text-[#10263c]">{formData.phone}</strong> within 24 business hours.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <a
                  href="tel:8125954033"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl gold-finish font-display font-bold uppercase tracking-wider text-xs shadow-md transition-all cursor-pointer"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Direct: (812) 595-4033</span>
                </a>
                <Link
                  href="/models"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#10263c] font-display font-semibold uppercase tracking-wider text-xs transition-colors"
                >
                  <span>Browse More Shelter Models</span>
                </Link>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="text-xs text-gray-400 hover:text-gray-700 underline cursor-pointer"
                >
                  Submit another quote request
                </button>
              </div>
            </div>
          ) : (
            /* ── ONE SIMPLE POWERFUL QUOTE FORM ──────────────────── */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* ── LEFT COLUMN: Selected Structure & Specifications (5 cols) ── */}
              <div className="lg:col-span-5 space-y-6">
                {/* Selected Model Card */}
                <div className="p-6 rounded-3xl bg-white border border-gray-200 shadow-sm space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                    <span className="text-[11px] font-display font-bold uppercase tracking-wider text-gray-500">
                      1. Selected Shelter Model
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowModelPicker(!showModelPicker)}
                      className="text-xs font-display font-bold text-[#996909] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>{showModelPicker ? "Close List" : "Change Model"}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          showModelPicker ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </div>

                  {/* Dropdown Model Switcher */}
                  {showModelPicker && (
                    <div className="p-3 bg-gray-50 rounded-2xl border border-gray-200 space-y-1.5 max-h-72 overflow-y-auto animate-in fade-in duration-150">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2 py-1">
                        Select Any Shelter or Blueprint:
                      </div>
                      {modelChoices.map((choice) => (
                        <button
                          key={choice.id}
                          type="button"
                          onClick={() => {
                            setSelectedModel(choice);
                            setShowModelPicker(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
                            selectedModel.id === choice.id
                              ? "bg-[#996909] text-white font-bold"
                              : "hover:bg-white text-gray-800"
                          }`}
                        >
                          <div className="truncate">
                            <div className="font-semibold truncate">{choice.name}</div>
                            <div
                              className={`text-[10px] ${
                                selectedModel.id === choice.id ? "text-red-100" : "text-gray-500"
                              }`}
                            >
                              {choice.category} • {choice.capacity}
                            </div>
                          </div>
                          <span className="shrink-0 font-bold">
                            ${choice.basePrice.toLocaleString("en-US")}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Model Visual & Details */}
                  <div className="space-y-4">
                    <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-white border border-gray-200/80 flex items-center justify-center p-2">
                      {selectedModel.previewImage ? (
                        <img
                          src={selectedModel.previewImage}
                          alt={selectedModel.name}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            // Fallback if image fails to load
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2 p-4 text-center">
                          <Layers className="w-10 h-10 text-gray-300" />
                          <span className="text-xs font-semibold">Engineered Blueprint &amp; Specs</span>
                        </div>
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#10263c]/85 backdrop-blur-sm text-white text-[10px] font-display font-bold uppercase tracking-wider">
                        {selectedModel.category}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-lg sm:text-xl text-[#10263c] leading-tight">
                        {selectedModel.name}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                        {selectedModel.desc}
                      </p>
                    </div>

                    {/* Specs Pills */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-2">
                        <Home className="w-3.5 h-3.5 text-[#996909] shrink-0" />
                        <div>
                          <div className="text-[10px] text-gray-400 uppercase font-mono">Area</div>
                          <div className="font-bold text-gray-800">{selectedModel.sqft} Sq Ft</div>
                        </div>
                      </div>
                      <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center gap-2">
                        <Shield className="w-3.5 h-3.5 text-[#996909] shrink-0" />
                        <div>
                          <div className="text-[10px] text-gray-400 uppercase font-mono">Capacity</div>
                          <div className="font-bold text-gray-800 truncate">{selectedModel.capacity}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Defense Upgrades & Add-ons */}
                <div className="p-6 rounded-3xl bg-white border border-gray-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                    <span className="text-[11px] font-display font-bold uppercase tracking-wider text-gray-500">
                      2. Optional Life-Support Upgrades
                    </span>
                    <span className="text-[10px] font-semibold text-gray-400">Optional</span>
                  </div>

                  <div className="space-y-2.5">
                    {addonOptions.map((addon) => {
                      const isSelected = selectedAddons.includes(addon.id);
                      return (
                        <div
                          key={addon.id}
                          onClick={() => toggleAddon(addon.id)}
                          className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? "border-[#996909] bg-red-50/50 ring-1 ring-[#996909]"
                              : "border-gray-200 bg-white hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <div
                              className={`w-4 h-4 rounded mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? "bg-[#996909] text-white"
                                  : "border border-gray-300 bg-white"
                              }`}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <div>
                              <div className="text-xs font-bold text-gray-900 leading-tight">
                                {addon.name}
                              </div>
                              <div className="text-[11px] text-gray-500 mt-0.5 leading-snug">
                                {addon.desc}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-[#996909] shrink-0">
                            +${addon.price.toLocaleString("en-US")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Estimate Breakdown Box */}
                <div className="p-6 rounded-3xl bg-[#091e33] text-white border border-[#cbdbe6] shadow-lg space-y-4">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>Base Model Turnkey:</span>
                    <span className="font-bold text-white">
                      ${selectedModel.basePrice.toLocaleString("en-US")}
                    </span>
                  </div>
                  {addonsTotal > 0 && (
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Selected Upgrades ({selectedAddons.length}):</span>
                      <span className="font-bold text-orange-400">
                        +${addonsTotal.toLocaleString("en-US")}
                      </span>
                    </div>
                  )}
                  <div className="pt-3 border-t border-[#cbdbe6] flex items-baseline justify-between">
                    <div>
                      <div className="text-[10px] font-display font-bold uppercase tracking-wider text-gray-400">
                        Estimated Turnkey Amount:
                      </div>
                      <div className="text-[11px] text-gray-500">
                        Includes certified structural engineering &amp; factory fabrication
                      </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-display font-black text-[#996909] tracking-tight">
                      ${totalEstimate.toLocaleString("en-US")}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#cbdbe6] flex items-center gap-2 text-[11px] text-gray-400">
                    <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>Fixed-price guarantee upon signed engineering review.</span>
                  </div>
                </div>

                {/* Direct Phone Assistance Banner */}
                <div className="p-4 rounded-2xl bg-white border border-gray-200 flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-[#996909] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      Prefer To Speak Directly?
                    </div>
                    <a
                      href="tel:8125954033"
                      className="text-xs sm:text-sm font-bold text-[#10263c] hover:text-[#996909] transition-colors"
                    >
                      Call (812) 595-4033 (Mon–Sat 8am–7pm EST)
                    </a>
                  </div>
                </div>
              </div>

              {/* ── RIGHT COLUMN: The One Simple Powerful Form (7 cols) ── */}
              <div className="lg:col-span-7">
                <div className="p-6 sm:p-10 rounded-3xl bg-white border border-gray-200 shadow-xl space-y-6">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-[#996909] text-xs font-bold border border-red-200/60 mb-2">
                      <Lock className="w-3 h-3 text-[#996909]" />
                      Strictly Confidential Project Intake
                    </span>
                    <h2 className="font-display font-black text-2xl sm:text-3xl text-[#10263c] tracking-tight">
                      Your Project &amp; Delivery Information
                    </h2>
                    <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
                      Complete this short form to receive your formal blueprint schematics and turnkey delivery estimate. No spam, NDA provided on request.
                    </p>
                  </div>

                  {error && (
                    <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                      {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Full Name & Phone */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                          Full Name <span className="text-[#996909]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="John Smith"
                          className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                          Phone Number <span className="text-[#996909]">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="(812) 555-0199"
                          className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] transition-colors"
                        />
                        <span className="text-[10px] text-gray-400 mt-0.5 block">
                          For engineering site verification
                        </span>
                      </div>
                    </div>

                    {/* Email & Location */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                          Email Address <span className="text-[#996909]">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="client@example.com"
                          className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] transition-colors"
                        />
                        <span className="text-[10px] text-gray-400 mt-0.5 block">
                          Where your formal quote &amp; CAD plans will be sent
                        </span>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                          Project Location (City, State / ZIP) <span className="text-[#996909]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          placeholder="e.g. Dallas, TX 75001"
                          className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] transition-colors"
                        />
                        <span className="text-[10px] text-gray-400 mt-0.5 block">
                          Needed to calculate freight &amp; soil engineering
                        </span>
                      </div>
                    </div>

                    {/* Timeline & Property Type */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                          Installation Timeline
                        </label>
                        <div className="relative">
                          <select
                            value={formData.timeline}
                            onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                            className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] bg-white appearance-none cursor-pointer"
                          >
                            <option value="Immediate (30-60 Days)">Immediate (Within 30–60 Days)</option>
                            <option value="1 to 3 Months">1 to 3 Months</option>
                            <option value="3 to 6 Months">3 to 6 Months</option>
                            <option value="Planning & Research">Planning &amp; Future Budgeting</option>
                          </select>
                          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                          Property / Ground Type
                        </label>
                        <div className="relative">
                          <select
                            value={formData.propertyType}
                            onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                            className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] bg-white appearance-none cursor-pointer"
                          >
                            <option value="Private Rural Acreage">Private Rural Acreage / Land</option>
                            <option value="Suburban Residential Lot">Suburban Residential Property</option>
                            <option value="Commercial / Facility Ground">Commercial / Facility Ground</option>
                            <option value="New Construction Pre-Build">New Construction / Pre-Build</option>
                          </select>
                          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Notes / Custom Requirements */}
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                        Project Details &amp; Custom Requirements (Optional)
                      </label>
                      <textarea
                        rows={3}
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder="Tell us about your property, desired burial depth, soil conditions, custom layout rooms, or specific threat protections..."
                        className="w-full text-xs sm:text-sm px-4 py-3 rounded-xl border border-gray-300 focus:outline-none focus:border-[#996909] focus:ring-1 focus:ring-[#996909] transition-colors"
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 px-6 rounded-2xl bg-[#996909] hover:bg-[#795005] active:bg-[#a81010] text-white font-display font-bold uppercase tracking-wider text-sm sm:text-base shadow-xl shadow-red-600/30 hover:shadow-2xl hover:shadow-red-600/40 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span>Submitting Quote Request...</span>
                          </>
                        ) : (
                          <>
                            <span>Request Itemized Turnkey Quote</span>
                            <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                          </>
                        )}
                      </button>
                    </div>

                    {/* Privacy & Guarantee Note */}
                    <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-gray-400 gap-2 text-center sm:text-left">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <span>Your inquiry is 100% confidential. Non-disclosure agreement on request.</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gray-500 shrink-0" />
                        <span>Response within 24 hours</span>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <CtaBanner
        title="Need Custom CAD Blueprint Revisions?"
        subtitle="Share your ideas with our team to explore layouts, available options, and the next steps for your project."
        ctaText="Speak With a CAD Engineer"
        ctaHref="/contact"
      />
    </>
  );
}
