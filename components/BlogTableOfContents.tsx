"use client";

import React, { useState } from "react";
import { List, ChevronDown, ChevronUp, ArrowUpRight } from "lucide-react";
import type { TocHeading } from "@/utils/text";

interface BlogTableOfContentsProps {
  items: TocHeading[];
}

export default function BlogTableOfContents({ items }: BlogTableOfContentsProps) {
  const [isOpen, setIsOpen] = useState(true);

  if (!items || items.length < 2) return null;

  return (
    <div className="mb-8 rounded-2xl border border-[#e7e9ee] bg-[#fbfbf9] shadow-[0_6px_24px_rgba(16,24,40,0.04)] overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="blog-toc-list"
        className="w-full flex items-center justify-between px-5 sm:px-6 py-4 bg-white border-b border-[#e7e9ee] text-left hover:bg-[#f9fafb] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#47634a]/15 border border-[#47634a]/40 flex items-center justify-center text-[#78550d]">
            <List className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[11px] font-black uppercase tracking-widest text-[#78550d] block leading-none mb-0.5">
              Quick Navigation
            </span>
            <span className="text-[14px] sm:text-[15px] font-black text-[#202b22]">
              Table of Contents ({items.length} Sections)
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#6b7280] bg-[#f3f4f6] px-2.5 py-1 rounded-md">
          {isOpen ? (
            <>
              Hide <ChevronUp className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              Show <ChevronDown className="w-3.5 h-3.5" />
            </>
          )}
        </span>
      </button>

      {isOpen && (
        <nav id="blog-toc-list" aria-label="Table of contents" className="p-4 sm:p-5">
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {items.map((item, idx) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className="group flex items-start gap-2.5 px-3 py-2 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-[#e7e9ee] transition-all"
                >
                  <span className="w-5 h-5 rounded-md bg-[#f3f4f6] group-hover:bg-[#47634a] text-[#6b7280] group-hover:text-[#202b22] text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 transition-colors">
                    {idx + 1}
                  </span>
                  <span className="text-[12.5px] font-bold text-[#374151] group-hover:text-[#202b22] leading-snug line-clamp-2 flex-1">
                    {item.text}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#9ca3af] group-hover:text-[#425c44] shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
    </div>
  );
}

