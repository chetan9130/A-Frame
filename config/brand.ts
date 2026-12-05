/** Customer-facing identity; legacy API namespaces and service URLs stay unchanged. */
export const BRAND_NAME = "A Frame";
export const BRAND_LOGO = "/images/a-frame/wordmark.svg";
export const BRAND_DESCRIPTION = "Discover A-frame homes, modular homes, prefab homes, tiny homes, cabins, and house kits. Explore models, compare layouts, and plan your next home.";

export function currentBrandName(value: string): string {
  return value
    .replace(/\bModularHome\.com\b/gi, BRAND_NAME)
    .replace(/\bAmish[ -]Made Homes\b/gi, BRAND_NAME)
    .replace(/\bamishmadehomes\.com\b/gi, "aframes.com")
    .replace(/\bamishbuiltcabins\.com\b/gi, "aframes.com")
    .replace(/\bAmish[ -]Built Cabins\b/gi, BRAND_NAME)
    .replace(/\bAmish[ -]Built Cabin\b/gi, BRAND_NAME)
    .replace(/\bAffordable\s+Houses?(\.com)?\b/gi, BRAND_NAME)
    .replace(/\bBombShelters?\.com\b/gi, BRAND_NAME)
    .replace(/\bBombShelters\b/gi, BRAND_NAME);
}

// Content returned by the CMS can include older branding in nested gallery and SEO fields.
export function brandedContent<T>(record: T): T {
  if (typeof record === "string") {
    if (/^(?:https?:|mailto:|tel:|\/)/i.test(record)) return record;
    return record.split(/(<[^>]+>)/g).map(part =>
      part.startsWith("<") ? part : currentBrandName(part)
    ).join("") as T;
  }
  if (Array.isArray(record)) return record.map(brandedContent) as T;
  if (record && typeof record === "object") {
    return Object.fromEntries(Object.entries(record).map(([key, value]) => [
      key, /^(id|slug|handle|blog_handle|category_slug|email)$/i.test(key) ? value : brandedContent(value),
    ])) as T;
  }
  return record;
}

export function brandText(value: string): string {
  return currentBrandName(value).replace(/BombShelters\.com|BombShelters/gi, BRAND_NAME);
}
