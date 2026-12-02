"use client";

import React, { useState } from "react";
import { Share2, Check } from "lucide-react";

export function ShareTourButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      try {
        await navigator.clipboard?.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {}
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full gold-finish text-xs font-display font-bold tracking-wide transition-colors cursor-pointer shrink-0 shadow-xs"
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Tour</span>
        </>
      )}
    </button>
  );
}
