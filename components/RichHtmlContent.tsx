import React from "react";
import { isHtml } from "@/utils/text";
import { sanitizeRichHtml } from "@/lib/sanitizeHtml";

interface RichHtmlContentProps {
  content?: string | string[] | null;
  className?: string;
}

export default function RichHtmlContent({ content, className = "" }: RichHtmlContentProps) {
  if (!content) return null;

  const fullString = Array.isArray(content) ? content.join("\n\n") : String(content);

  if (!fullString.trim()) return null;

  if (isHtml(fullString)) {
    const cleanHtml = sanitizeRichHtml(fullString);
    return (
      <div
        className={`rich-html ${className}`}
        dangerouslySetInnerHTML={{ __html: cleanHtml }}
      />
    );
  }

  const paragraphs = Array.isArray(content)
    ? content
    : fullString.split(/\n\n+/).filter(Boolean);

  return (
    <div className={`rich-html space-y-4 ${className}`}>
      {paragraphs.map((p, idx) => (
        <p key={idx} className="text-[#4b5563] text-[15px] leading-[1.8] font-medium">
          {p}
        </p>
      ))}
    </div>
  );
}

