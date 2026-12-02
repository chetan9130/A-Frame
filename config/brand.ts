/** Customer-facing identity; legacy API namespaces and service URLs stay unchanged. */
export const BRAND_NAME = "Amish Built Cabins";
export const BRAND_LOGO = "/images/affordable/amish-built-cabins.webp";
export const BRAND_DESCRIPTION = "Find affordable modular homes, prefab homes, tiny homes, cabins, and house kits. Explore models, compare layouts, and plan your next home.";

export function currentBrandName(value: string): string {
  return value
    .replace(/\bAffordable\s+Houses?(\.com)?\b/gi, BRAND_NAME)
    .replace(/\bBombShelters?\.com\b/gi, BRAND_NAME)
    .replace(/\bBombShelters\b/gi, BRAND_NAME);
}

// Content returned by the CMS can include older branding in nested gallery and SEO fields.
export function brandedContent<T>(record: T): T {
  if (typeof record === "string") return currentBrandName(record) as T;
  if (Array.isArray(record)) return record.map(brandedContent) as T;
  if (record && typeof record === "object") {
    return Object.fromEntries(Object.entries(record).map(([key, value]) => [key, brandedContent(value)])) as T;
  }
  return record;
}

export function brandText(value: string): string {
  return currentBrandName(value).replace(/BombShelters\.com|BombShelters/gi, BRAND_NAME);
}
