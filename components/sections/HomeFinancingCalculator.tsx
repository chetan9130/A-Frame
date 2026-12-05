"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, CheckCircle2, ArrowRight } from "lucide-react";

export function HomeFinancingCalculator() {
  const [homePrice, setHomePrice] = useState(125000);
  const [downPercent, setDownPercent] = useState(15);
  const [termYears, setTermYears] = useState(20);
  const [apr, setApr] = useState(6.75);

  const monthlyPayment = useMemo(() => {
    const principal = Math.max(0, homePrice * (1 - downPercent / 100));
    const monthlyRate = apr / 100 / 12;
    const n = termYears * 12;
    if (monthlyRate === 0) return principal / n;
    return (principal * (monthlyRate * Math.pow(1 + monthlyRate, n))) / (Math.pow(1 + monthlyRate, n) - 1);
  }, [homePrice, downPercent, termYears, apr]);

  const downAmount = Math.round(homePrice * (downPercent / 100));

  return (
    <section id="financing" className="bg-white text-[#202b22] py-10 sm:py-14 border-b border-[#dce5ed] w-full">
      <div className="site-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Financing Overview */}
          <div className="lg:col-span-5 bg-[#202b22] text-white rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-md">
            <div>
              <span className="inline-block text-[11px] font-display font-bold uppercase tracking-[0.14em] text-orange-300 mb-2">
                Flexible Payment Options
              </span>
              <h2 className="font-sans font-extrabold text-[26px] sm:text-[32px] leading-tight tracking-tight">
                Financing Your <span className="text-orange-300">Affordable Home</span>
              </h2>
              <p className="mt-3 text-sm text-white/85 leading-relaxed">
                Flexible lending options designed for modular homes, cabins, prefab kits, and land-home packages so you can build on your timeline.
              </p>

              <ul className="mt-5 space-y-2.5 text-sm text-white/90">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#47634a] shrink-0" />
                  <span>Construction-to-permanent &amp; chattel loan options</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#47634a] shrink-0" />
                  <span>Fast pre-qualification with transparent terms</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#47634a] shrink-0" />
                  <span>Competitive fixed rates up to 30 years</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/financing"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#47634a] hover:bg-[#425c44] text-white font-display font-semibold text-sm uppercase tracking-wider transition-colors"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/quote"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/20 font-display font-semibold text-sm uppercase tracking-wider transition-colors"
              >
                <span>Apply for Quote</span>
              </Link>
            </div>
          </div>

          {/* Right: Interactive Monthly Payment Estimator */}
          <div className="lg:col-span-7 bg-[#f7f5ef] border border-[#dce5ed] rounded-xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-2">
                <Calculator className="w-5 h-5 text-[#47634a]" />
                <h3 className="font-display font-bold text-xl text-[#253d2b]">
                  Estimate Your Monthly Payment
                </h3>
              </div>
              <div className="text-right">
                <span className="block text-[11px] uppercase tracking-wider font-semibold text-[#526170]">
                  Est. Monthly
                </span>
                <span className="font-display font-bold text-2xl sm:text-3xl text-[#47634a]">
                  ${Math.round(monthlyPayment).toLocaleString("en-US")}
                  <span className="text-xs font-sans font-medium text-[#526170]">/mo</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-[#dce5ed] rounded-lg p-3.5">
                <div className="flex justify-between text-xs font-semibold text-[#202b22] mb-2">
                  <span>Home Price</span>
                  <span className="font-display text-sm text-[#253d2b]">${homePrice.toLocaleString("en-US")}</span>
                </div>
                <input
                  type="range"
                  min={35000}
                  max={450000}
                  step={5000}
                  value={homePrice}
                  onChange={(e) => setHomePrice(Number(e.target.value))}
                  className="w-full accent-[#47634a] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#64748b] mt-1">
                  <span>$35K</span>
                  <span>$450K</span>
                </div>
              </div>

              <div className="bg-white border border-[#dce5ed] rounded-lg p-3.5">
                <div className="flex justify-between text-xs font-semibold text-[#202b22] mb-2">
                  <span>Down Payment ({downPercent}%)</span>
                  <span className="font-display text-sm text-[#253d2b]">${downAmount.toLocaleString("en-US")}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={40}
                  step={5}
                  value={downPercent}
                  onChange={(e) => setDownPercent(Number(e.target.value))}
                  className="w-full accent-[#47634a] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#64748b] mt-1">
                  <span>5%</span>
                  <span>40%</span>
                </div>
              </div>

              <div className="bg-white border border-[#dce5ed] rounded-lg p-3.5">
                <div className="flex justify-between text-xs font-semibold text-[#202b22] mb-2">
                  <span>Loan Term</span>
                  <span className="font-display text-sm text-[#253d2b]">{termYears} Years</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[15, 20, 30].map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => setTermYears(yr)}
                      className={`py-1.5 rounded-md text-xs font-display font-semibold border transition-colors cursor-pointer ${
                        termYears === yr
                          ? "bg-[#253d2b] text-white border-[#253d2b]"
                          : "bg-[#f7f5ef] text-[#202b22] border-[#dce5ed] hover:border-[#47634a]"
                      }`}
                    >
                      {yr} yr
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#dce5ed] rounded-lg p-3.5">
                <div className="flex justify-between text-xs font-semibold text-[#202b22] mb-2">
                  <span>Est. Interest Rate (APR)</span>
                  <span className="font-display text-sm text-[#253d2b]">{apr.toFixed(2)}%</span>
                </div>
                <input
                  type="range"
                  min={4.5}
                  max={10.5}
                  step={0.25}
                  value={apr}
                  onChange={(e) => setApr(Number(e.target.value))}
                  className="w-full accent-[#47634a] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#64748b] mt-1">
                  <span>4.5%</span>
                  <span>10.5%</span>
                </div>
              </div>
            </div>

            <p className="mt-3.5 text-[11px] text-[#64748b]">
              * Estimate reflects principal &amp; interest only and excludes property taxes, insurance, or site prep costs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
