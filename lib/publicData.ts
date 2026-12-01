export interface CmsPage {
  id?: string;
  title: string;
  slug: string;
  handle?: string;
  body_html?: string;
  meta_description?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

const STATIC_TOP_LEVEL_ROUTES = new Set([
  "about", "accessibility", "contact", "delivery", "faqs", "financing", "how-it-works", "pricing",
  "privacy-policy", "refund-cancellation-policy", "shipping-delivery-policy", "terms-of-service",
  "warranty", "quote", "resources", "videos", "blogs", "models", "collections", "floor-plans",
  "upload-floor-plan", "bomb-shelters", "modular-cabins", "modular-storage",
]);

export function getPageUrl(page: { slug?: string | null; handle?: string | null } | null | undefined): string | null {
  if (!page) return null;
  const raw = page.slug || page.handle;
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "undefined" || trimmed === "null") return null;
  const clean = trimmed.replace(/^\/+|\/+$/g, "").replace(/[^a-z0-9_-]+/g, "-");
  if (!clean || clean === "undefined" || clean === "null") return null;
  if (clean === "home") return "/";
  // Pages that have a dedicated top-level route live there; every other CMS page is served by /pages/[slug].
  return STATIC_TOP_LEVEL_ROUTES.has(clean) ? `/${clean}` : `/pages/${clean}`;
}

