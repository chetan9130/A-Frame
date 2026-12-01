import sanitizeHtml from "sanitize-html";

/**
 * Allowlist HTML sanitizer for CMS / blog / product rich text.
 * SERVER-SIDE ONLY: import from server components or data-layer code, never from a
 * "use client" module (it would bloat the browser bundle).
 *
 * Everything not explicitly allowed is dropped: <script>, <style>, <iframe>, <object>, <embed>,
 * <form>, <base>, <svg>, inline event handlers, javascript:/data: URLs, etc.
 */
const ALLOWED_TAGS = [
  "h1", "h2", "h3", "h4", "h5", "h6",
  "p", "br", "hr", "div", "span", "blockquote", "pre", "code",
  "strong", "b", "em", "i", "u", "s", "sub", "sup", "small", "mark",
  "ul", "ol", "li", "dl", "dt", "dd",
  "a", "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
  "iframe", // restricted to the trusted video hosts below
];

export function sanitizeRichHtml(html?: string | null): string {
  if (!html) return "";
  return sanitizeHtml(String(html), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel", "name"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      "*": ["id", "class"],
      iframe: ["src", "width", "height", "title", "allowfullscreen", "loading", "referrerpolicy"],
      th: ["colspan", "rowspan"],
      td: ["colspan", "rowspan"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
    allowIframeRelativeUrls: false,
    allowProtocolRelative: false,
    disallowedTagsMode: "discard",
    transformTags: {
      a: (tagName, attribs) => {
        const next = { ...attribs };
        if (next.target === "_blank") next.rel = "noopener noreferrer";
        else delete next.target;
        return { tagName, attribs: next };
      },
    },
  });
}

/** Escapes a JSON string for safe embedding inside an inline <script type="application/ld+json">. */
export function safeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
