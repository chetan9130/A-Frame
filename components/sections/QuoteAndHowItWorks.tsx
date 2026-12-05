"use client";

import React, { useState } from "react";
import { Search, FileText, Sliders, Hammer, Truck, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

const STEPS = [
  { num: 1, title: "Browse", desc: "Explore engineered homes, cabins, and house kits.", Icon: Search },
  { num: 2, title: "Quote", desc: "Receive transparent pricing and financing options.", Icon: FileText },
  { num: 3, title: "Customize", desc: "Tailor floor plans, finishes, and site specs.", Icon: Sliders },
  { num: 4, title: "Build", desc: "Precision factory construction with strict QA.", Icon: Hammer },
  { num: 5, title: "Deliver", desc: "Nationwide delivery and setup coordination.", Icon: Truck },
];

export function QuoteAndHowItWorks() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState("Modular Homes");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/bombshelter/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          project_type: interest,
          message: notes || `Homepage custom quote request for ${interest}`,
          source: "homepage_quote_section",
        }),
      });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        setStatus({ type: "success", text: "Quote request received! Our team will contact you shortly." });
        setName("");
        setEmail("");
        setPhone("");
        setNotes("");
      } else {
        setStatus({ type: "error", text: data.message || "Please check your details and try again." });
      }
    } catch {
      setStatus({ type: "error", text: "Network error. Please try again or call us directly." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="quote" className="bg-[#f7f5ef] text-[#202b22] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Get Your Custom Quote */}
          <div className="lg:col-span-6 bg-white border border-[#dce5ed] rounded-xl p-6 sm:p-7 shadow-sm">
            <span className="inline-block text-[11px] font-display font-bold uppercase tracking-[0.14em] text-[#425c44] mb-1">
              Free Estimate
            </span>
            <h2 className="font-sans font-extrabold text-[24px] sm:text-[30px] leading-tight tracking-tight text-[#253d2b]">
              Get Your <span className="text-[#47634a]">Custom Quote</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#4a5568]">
              Tell us about your project and we&apos;ll get back to you with custom pricing and delivery timelines.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full h-11 rounded-lg bg-[#f7f5ef] border border-[#cfd8cd] px-3.5 text-sm text-[#202b22] focus:bg-white focus:outline-none focus:border-[#253d2b]"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="w-full h-11 rounded-lg bg-[#f7f5ef] border border-[#cfd8cd] px-3.5 text-sm text-[#202b22] focus:bg-white focus:outline-none focus:border-[#253d2b]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number *"
                  className="w-full h-11 rounded-lg bg-[#f7f5ef] border border-[#cfd8cd] px-3.5 text-sm text-[#202b22] focus:bg-white focus:outline-none focus:border-[#253d2b]"
                />
                <select
                  value={interest}
                  onChange={(e) => setInterest(e.target.value)}
                  className="w-full h-11 rounded-lg bg-[#f7f5ef] border border-[#cfd8cd] px-3.5 text-sm text-[#202b22] focus:bg-white focus:outline-none focus:border-[#253d2b]"
                >
                  <option value="Modular Homes">Modular Homes</option>
                  <option value="Prefab Homes">Prefab Homes</option>
                  <option value="House Kits">House Kits</option>
                  <option value="Barndominiums">Barndominiums</option>
                  <option value="Cabins & Cottages">Cabins &amp; Cottages</option>
                  <option value="Tiny Homes">Tiny Homes</option>
                  <option value="ADUs & Guest Homes">ADUs &amp; Guest Homes</option>
                  <option value="Bomb Shelters">Bomb Shelters</option>
                </select>
              </div>

              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell us your target size, state/ZIP, or desired model..."
                className="w-full rounded-lg bg-[#f7f5ef] border border-[#cfd8cd] px-3.5 py-2.5 text-sm text-[#202b22] focus:bg-white focus:outline-none focus:border-[#253d2b]"
              />

              {status && (
                <div
                  className={`p-3 rounded-lg text-xs font-medium flex items-center gap-2 ${
                    status.type === "success"
                      ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
                      : "bg-red-50 border border-red-200 text-red-800"
                  }`}
                >
                  {status.type === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  <span>{status.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-lg bg-[#47634a] hover:bg-[#425c44] disabled:opacity-60 text-white font-display font-semibold text-sm uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Submit Quote</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right: 5-Step How It Works */}
          <div id="how-it-works" className="lg:col-span-6 bg-white border border-[#dce5ed] rounded-xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <span className="inline-block text-[11px] font-display font-bold uppercase tracking-[0.14em] text-[#425c44] mb-1">
                5 Simple Steps
              </span>
              <h2 className="font-sans font-extrabold text-[24px] sm:text-[30px] leading-tight tracking-tight text-[#253d2b]">
                How It <span className="text-[#47634a]">Works</span>
              </h2>
              <p className="mt-1.5 text-sm text-[#4a5568]">
                A simple, transparent process from exploring models to delivery on your land.
              </p>

              <div className="mt-5 space-y-3">
                {STEPS.map(({ num, title, desc, Icon }) => (
                  <div
                    key={num}
                    className="flex items-center gap-3.5 p-3 rounded-lg bg-[#f7f5ef] border border-[#dce5ed] hover:border-[#47634a]/60 transition-colors"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#47634a] text-white font-display font-bold text-sm flex items-center justify-center shrink-0 shadow-xs">
                      {num}
                    </span>
                    <Icon className="w-5 h-5 text-[#253d2b] shrink-0" strokeWidth={1.75} />
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-[15px] text-[#202b22] leading-tight">
                        {title}
                      </h3>
                      <p className="text-xs text-[#4a5568] mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
