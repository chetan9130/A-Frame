/**
 * Strips all HTML tags, script/style tags, and decodes basic HTML entities
 * to produce clean plain text suitable for card excerpts and previews.
 */
export function stripHtml(html?: string | null): string {
  if (!html) return "";
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&mdash;/gi, "—")
    .replace(/&ndash;/gi, "–")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Checks if a string contains HTML markup tags.
 */
export function isHtml(str?: string | null): boolean {
  if (!str) return false;
  return /<[a-z][\s\S]*>/i.test(str);
}

/**
 * Truncates plain text or HTML cleanly to a max character length.
 */
export function truncateText(text?: string | null, maxLength = 150): string {
  const clean = stripHtml(text);
  if (clean.length <= maxLength) return clean;
  return clean.slice(0, maxLength).replace(/\s+\S*$/, "") + "...";
}

/**
 * Converts ALL-CAPS or clickbait YouTube-style blog titles (e.g., "ONLY $285K FOR THIS GATLINBURG LODGE?!")
 * into clean, authoritative Title Case editorial headings.
 */
export function formatEditorialTitle(rawTitle?: string | null): string {
  if (!rawTitle) return "";
  let text = rawTitle
    .replace(/\?!|!\?/g, "")
    .replace(/!+/g, "")
    .replace(/\s*\|\s*/g, " — ")
    .replace(/\s+/g, " ")
    .trim();

  const minorWords = new Set([
    "a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into",
    "nor", "of", "on", "onto", "or", "over", "per", "so", "the", "to", "up",
    "via", "vs", "vs.", "with", "yet"
  ]);

  const preserveUpper = new Set([
    "ADU", "ADUS", "SQ", "FT", "DIY", "USA", "UK", "SIP", "SIPS", "HUD",
    "FEMA", "HVAC", "LED", "RV", "IRC", "IBC", "ZIP", "OSB", "LVL", "II", "III",
    "NBC", "EMP", "CBRN", "HEPA", "UL"
  ]);

  const words = text.split(" ");
  return words
    .map((word, index) => {
      const cleanWord = word.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
      if (preserveUpper.has(cleanWord)) {
        if (cleanWord === "ADUS") return word.replace(/adus/i, "ADUs");
        if (cleanWord === "SIPS") return word.replace(/sips/i, "SIPs");
        if (cleanWord === "SQ" || cleanWord === "FT") {
          return cleanWord === "SQ" ? "Sq." : "Ft.";
        }
        return word.toUpperCase();
      }
      if (/^\$?\d+[kKmM]\??$/.test(word)) {
        return word.toUpperCase().replace(/\?$/, "");
      }
      if (/^[A-Z]{2,}$/.test(word)) {
        const lower = word.toLowerCase();
        if (index > 0 && minorWords.has(lower)) {
          return lower;
        }
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      const lower = word.toLowerCase();
      if (index > 0 && minorWords.has(lower) && words[index - 1] !== "—") {
        return lower;
      }
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

/**
 * Extracts structured architectural specs (Price, Sq. Ft., Beds, Baths, Loft, Quality)
 * from a blog post's title and HTML content for the Quick Spec Ribbon and Key Specs table.
 */
export interface ExtractedArticleSpecs {
  price: string | null;
  sqft: string | null;
  bedrooms: string | null;
  bathrooms: string | null;
  loft: string;
  quality: string;
  builtType: string;
  style: string;
}

export function extractArticleSpecs(title?: string | null, htmlOrText?: string | null): ExtractedArticleSpecs {
  const combined = `${title || ""} ${stripHtml(htmlOrText || "")}`;

  let price: string | null = null;
  const priceMatch = combined.match(/\$\s*(\d{2,3}(?:,\d{3})+(?:\.\d{2})?|\d{2,3}\s*[kK])/);
  if (priceMatch) {
    const rawVal = priceMatch[1].replace(/\s+/g, "").toUpperCase();
    if (rawVal.endsWith("K")) {
      const num = parseInt(rawVal.replace("K", ""), 10);
      price = `$${(num * 1000).toLocaleString()}`;
    } else {
      price = `$${rawVal}`;
    }
  }

  let sqft: string | null = null;
  const sqftMatch = combined.match(/(\d{1,2},\d{3}|\d{3,4})\s*(?:sq\.?\s*ft\.?|square\s*feet|sqft)/i);
  if (sqftMatch) {
    const rawNum = parseInt(sqftMatch[1].replace(/,/g, ""), 10);
    if (rawNum >= 200 && rawNum <= 15000) {
      sqft = `${rawNum.toLocaleString()} Sq. Ft.`;
    }
  }

  let bedrooms: string | null = null;
  const bedMatch = combined.match(/(\d+)\s*(?:-|\s)?(?:bed(?:room)?s?|br\b)/i);
  if (bedMatch) {
    const count = parseInt(bedMatch[1], 10);
    if (count >= 1 && count <= 12) {
      bedrooms = `${count} ${count === 1 ? "Bedroom" : "Bedrooms"}`;
    }
  }

  let bathrooms: string | null = null;
  const bathMatch = combined.match(/(\d+(?:\.\d)?)\s*(?:-|\s)?(?:bath(?:room)?s?|ba\b)/i);
  if (bathMatch) {
    const count = parseFloat(bathMatch[1]);
    if (count >= 1 && count <= 12) {
      bathrooms = `${bathMatch[1]} ${count === 1 ? "Bathroom" : "Bathrooms"}`;
    }
  }

  const hasLoft = /\bloft\b/i.test(combined);
  const isAmish = /\bamish\b/i.test(combined);
  const isSteel = /\bsteel\b/i.test(combined);

  return {
    price,
    sqft,
    bedrooms,
    bathrooms,
    loft: hasLoft ? "Included (+ Loft)" : "Optional / Custom",
    quality: isAmish ? "Amish-Crafted" : isSteel ? "Precision Steel" : "IRC / HUD Certified",
    builtType: "Factory-Built Modular",
    style: /\bcabin|lodge\b/i.test(combined) ? "Modular Cabin / Lodge" : "Custom Modular Home",
  };
}

/**
 * Cleans raw Shopify blog HTML by removing duplicate inline H1 titles,
 * stripping redundant inline YouTube iframes (when rendered in the dedicated player),
 * and normalizing spacing.
 */
export function cleanBlogHtml(html?: string | null, removeIframes = false): string {
  if (!html) return "";
  let cleaned = html
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/gi, "");

  if (removeIframes) {
    cleaned = cleaned.replace(/<iframe[^>]*youtube[^>]*>[\s\S]*?<\/iframe>/gi, "");
  }

  cleaned = cleaned.replace(/<p[^>]*>\s*(?:&nbsp;|\s|<br\s*\/?>)*\s*<\/p>/gi, "");

  return cleaned.trim();
}

export interface TocHeading {
  id: string;
  text: string;
  level: number;
}

/**
 * Parses H2 and H3 headings from HTML content, injects deterministic `id` attributes
 * into the HTML string, and returns the structured Table of Contents list.
 */
export function extractHeadingsWithIds(html: string): { htmlWithIds: string; headings: TocHeading[] } {
  if (!html) return { htmlWithIds: "", headings: [] };
  const headings: TocHeading[] = [];
  const usedIds = new Set<string>();

  const htmlWithIds = html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (fullMatch, levelStr, attrs, innerHtml) => {
    const level = parseInt(levelStr, 10);
    const plainText = stripHtml(innerHtml).trim();
    if (!plainText || plainText.length < 3) return fullMatch;

    const existingIdMatch = attrs.match(/\bid=["']([^"']+)["']/i);
    let slug = existingIdMatch
      ? existingIdMatch[1]
      : plainText
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 64);

    if (!slug) slug = `section-${headings.length + 1}`;
    let uniqueSlug = slug;
    let counter = 2;
    while (usedIds.has(uniqueSlug)) {
      uniqueSlug = `${slug}-${counter++}`;
    }
    usedIds.add(uniqueSlug);

    headings.push({
      id: uniqueSlug,
      text: formatEditorialTitle(plainText),
      level,
    });

    if (existingIdMatch) {
      return fullMatch;
    }
    return `<h${level} id="${uniqueSlug}" class="scroll-mt-28"${attrs}>${innerHtml}</h${level}>`;
  });

  return { htmlWithIds, headings };
}
