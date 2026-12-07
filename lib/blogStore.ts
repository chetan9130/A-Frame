import { brandedContent } from "@/config/brand";
import fs from "fs";
import path from "path";
import { supabaseAdmin, isSupabaseConfigured } from "./supabase";

export const BOMBSHELTER_BLOG_HANDLE = "bombshelters";
const LEGACY_NEWS_BLOG_HANDLE = "news";

export interface BombShelterBlogPost {
  id: string;
  handle: string;
  title: string;
  summary: string;
  body_html: string;
  tags: string[];
  image_url: string;
  image?: string;
  published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  blog_handle?: string;
  status?: "PUBLISHED" | "DRAFT" | "ARCHIVED";
  slug?: string;
  excerpt?: string;
  author?: string;
  featuredImage?: string;
  publishedAt?: string;
  date?: string;
  readTime?: string;
  content?: string | string[];
  seoTitle?: string;
  metaDescription?: string;
  embeddedVideoUrl?: string;
  youtube_video_id?: string | null;
  introduction?: string;
  category?: string;
  category_slug?: string;
  categories?: string[];
  heroBackground?: string;
  imageAltText?: string;
  canonicalUrl?: string;
  keyTakeaways?: string[];
  sqft?: string;
  bedrooms?: string;
  bathrooms?: string;
  stories?: string;
  hasLoft?: boolean | string;
  buildingStyle?: string;
  buildType?: string;
  price?: string;
  startingPrice?: string;
  qualityBadge?: string;
  pullQuote?: string;
  pullQuoteAuthor?: string;
  customFeatures?: Array<{ label?: string; value?: string; title?: string; desc?: string; icon?: string }>;
}

const DEFAULT_BLOGS: BombShelterBlogPost[] = [
  {
    id: "nbc-air-filtration-guide",
    handle: "nbc-air-filtration-guide",
    slug: "nbc-air-filtration-guide",
    title: "Understanding NBC Air Filtration for Subterranean Bunkers",
    summary: "A technical overview of Nuclear, Biological, and Chemical air scrubbing systems and positive pressure sealing.",
    excerpt: "A technical overview of Nuclear, Biological, and Chemical air scrubbing systems and positive pressure sealing.",
    body_html: "<p>When designing an underground blast shelter, air filtration is life-critical. Modern systems integrate high-efficiency particulate air (HEPA) filters combined with activated carbon beds designed to eliminate radiological dust, biological pathogens, and chemical weapon agents.</p>",
    tags: ["Filtration", "NBC", "Life Support"],
    category: "Bomb Shelters & Bunkers",
    category_slug: "bombshelters",
    readTime: "5 min read",
    date: "May 20, 2026",
    image_url: "/images/hero-bunker.png",
    image: "/images/hero-bunker.png",
    published: true,
    status: "PUBLISHED",
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fema-p320-tornado-shelters",
    handle: "fema-p320-tornado-shelters",
    slug: "fema-p320-tornado-shelters",
    title: "FEMA P-320 Compliance: Engineering EF5 Tornado Resistance",
    summary: "How cold-formed structural steel and impact-resistant doors achieve certified protection against 250 MPH winds.",
    excerpt: "How cold-formed structural steel and impact-resistant doors achieve certified protection against 250 MPH winds.",
    body_html: "<p>FEMA P-320 guidelines mandate stringent structural testing, including resisting 15-lb 2x4 lumber fired at 100 MPH. Our corrugated steel and reinforced concrete shelters exceed ICC 500 standards for extreme wind emergencies.</p>",
    tags: ["FEMA", "Tornado", "Engineering"],
    category: "Bomb Shelters & Bunkers",
    category_slug: "bombshelters",
    readTime: "5 min read",
    date: "May 18, 2026",
    image_url: "/images/cat-storm-shelters.png",
    image: "/images/cat-storm-shelters.png",
    published: true,
    status: "PUBLISHED",
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const DATA_DIR = path.join(process.cwd(), "data");
const BLOGS_FILE = path.join(DATA_DIR, "custom_blogs.json");
const MIGRATED_ARTICLES_FILE = path.join(DATA_DIR, "migrated_articles.json");

let cachedMigratedArticles: any[] | null = null;
let cachedMigratedMap: Map<string, any> | null = null;

function getMigratedArticles(): any[] {
  if (cachedMigratedArticles) return cachedMigratedArticles;
  try {
    if (fs.existsSync(MIGRATED_ARTICLES_FILE)) {
      const raw = fs.readFileSync(MIGRATED_ARTICLES_FILE, "utf-8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cachedMigratedArticles = parsed.map(item => brandedContent(item));
        cachedMigratedMap = new Map();
        for (const item of cachedMigratedArticles) {
          const slug = String(item.handle || item.slug || "").toLowerCase().trim();
          if (slug) cachedMigratedMap.set(slug, item);
        }
        return cachedMigratedArticles;
      }
    }
  } catch (err) {
    console.warn("Error reading migrated_articles.json:", err);
  }
  cachedMigratedArticles = [];
  cachedMigratedMap = new Map();
  return [];
}

function getMigratedBySlug(slug: string): any | undefined {
  if (!cachedMigratedMap) getMigratedArticles();
  return cachedMigratedMap?.get(slug.toLowerCase().trim());
}

function ensureDataDirectory() {
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error("Error creating data directory:", err);
  }
}

export function readLocalBlogs(): BombShelterBlogPost[] {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(BLOGS_FILE)) {
      if (!process.env.VERCEL) {
        fs.writeFileSync(BLOGS_FILE, JSON.stringify(DEFAULT_BLOGS, null, 2), "utf-8");
      }
      return DEFAULT_BLOGS;
    }
    const data = fs.readFileSync(BLOGS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BLOGS;
  } catch (error) {
    console.error("Error reading custom_blogs.json:", error);
    return DEFAULT_BLOGS;
  }
}

export function writeLocalBlogs(blogs: BombShelterBlogPost[]): void {
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(BLOGS_FILE, JSON.stringify(blogs, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to custom_blogs.json:", error);
  }
}

const BLOG_META_REGEX = /\n?<!--BLOG_META:([\s\S]*?)-->\s*$/;

function unpackBlogBody(rawBody?: string | null): { cleanBody: string; meta: Record<string, any> } {
  const str = String(rawBody || "");
  const match = str.match(BLOG_META_REGEX);
  if (!match) return { cleanBody: str, meta: {} };
  try {
    const meta = JSON.parse(match[1]);
    return {
      cleanBody: str.replace(BLOG_META_REGEX, ""),
      meta: meta && typeof meta === "object" ? meta : {},
    };
  } catch {
    return { cleanBody: str.replace(BLOG_META_REGEX, ""), meta: {} };
  }
}

function packBlogBody(cleanBody: string, meta: Record<string, any>): string {
  const cleaned = String(cleanBody || "").replace(BLOG_META_REGEX, "");
  const filtered: Record<string, any> = {};
  for (const [k, v] of Object.entries(meta)) {
    if (v !== undefined && v !== null && v !== "") {
      filtered[k] = v;
    }
  }
  if (Object.keys(filtered).length === 0) return cleaned;
  return `${cleaned}\n<!--BLOG_META:${JSON.stringify(filtered)}-->`;
}

const BLOG_HANDLE_TO_CATEGORY: Record<string, string> = {
  "modular-homes-prefab-homes": "Modular Homes & Prefab Homes",
  "modular-cabins": "Modular Cabins",
  "modular-construction": "Modular Construction",
  "bombshelters": "Bomb Shelters & Bunkers",
  "news": "Building Guides",
  "building-guides": "Building Guides",
};

function resolveBlogImage(b: any): string {
  const raw = b.thumbnail_url || b.image_url || b.featuredImage || b.featured_image || b.image;
  if (raw && typeof raw === "string" && !raw.includes("1600585154340-be6161a56a0c") && !raw.includes("newmodularlogo")) {
    return raw;
  }

  const titleLower = `${b.title || ""} ${b.slug || ""} ${b.handle || ""}`.toLowerCase();
  if (titleLower.includes("nordic") || titleLower.includes("cabin")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/newwow.jpg?v=1732341345";
  }
  if (titleLower.includes("barndominium") || titleLower.includes("barndo")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/BM3945-front_1.png?v=1750743065";
  }
  if (titleLower.includes("adu") || titleLower.includes("granny")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/ad16.jpg?v=1732947308";
  }
  if (titleLower.includes("stick") || titleLower.includes("traditional")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/newwow7.jpg?v=1732341691";
  }
  if (titleLower.includes("factory") || titleLower.includes("steel")) {
    return "https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?auto=format&fit=crop&w=1200&q=80";
  }
  if (titleLower.includes("financing") || titleLower.includes("cost") || titleLower.includes("loan")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/wow5z.jpg?v=1736124545";
  }
  if (titleLower.includes("permit") || titleLower.includes("zoning")) {
    return "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80";
  }
  if (titleLower.includes("buyer") || titleLower.includes("kit")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/BM2334-FRONT.jpg?v=1752962746";
  }
  if (titleLower.includes("sip") || titleLower.includes("insulation") || titleLower.includes("energy")) {
    return "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/m1_ce95e0cb-7b02-4d09-b913-1fc48d1b48f1.jpg?v=1774680383";
  }

  return raw || "https://cdn.shopify.com/s/files/1/0897/2959/7756/files/newwow7.jpg?v=1732341691";
}

function formatDisplayDate(dateStr?: string | null, fallback = "Recent"): string {
  if (!dateStr) return fallback;
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    }
  } catch {}
  return fallback;
}

export function mapDatabaseBlog(row: any): BombShelterBlogPost {
  const item = brandedContent(row);
  const rawBodyInput =
    typeof item.body_html === "string" && item.body_html.trim()
      ? item.body_html
      : Array.isArray(item.content)
        ? item.content.join("\n")
        : String(item.content || "");

  const { cleanBody, meta } = unpackBlogBody(rawBodyInput);
  const handle = String(item.handle || item.slug || item.id || "").toLowerCase().trim().replace(/^\/+|\/+$/g, "");
  const migratedMatch = getMigratedBySlug(handle);

  const rawStatus = String(meta.status || item.status || (item.published_at || item.published ? "PUBLISHED" : "DRAFT")).toUpperCase();
  const status: "PUBLISHED" | "DRAFT" | "ARCHIVED" =
    rawStatus === "PUBLISHED" ? "PUBLISHED" : rawStatus === "ARCHIVED" ? "ARCHIVED" : "DRAFT";

  const blogHandle = item.blog_handle || migratedMatch?.category_slug || LEGACY_NEWS_BLOG_HANDLE;
  const resolvedCategory =
    meta.category ||
    item.category ||
    migratedMatch?.category ||
    BLOG_HANDLE_TO_CATEGORY[blogHandle] ||
    (Array.isArray(item.categories) && item.categories[0]) ||
    "Building Guides";

  const resolvedCategorySlug = (
    meta.category_slug ||
    item.category_slug ||
    migratedMatch?.category_slug ||
    (BLOG_HANDLE_TO_CATEGORY[blogHandle] ? blogHandle : resolvedCategory.toLowerCase().replace(/[^a-z0-9]+/g, "-"))
  ).replace(/^blogs-/, "");

  const imageUrl = resolveBlogImage({
    ...migratedMatch,
    ...item,
    ...meta,
  });

  const summary = item.excerpt || item.summary || migratedMatch?.excerpt || "";
  const publishedAt = item.published_at || item.publishedAt || migratedMatch?.published_at || null;
  const createdAt = item.created_at || item.createdAt || publishedAt || new Date().toISOString();
  const formattedDate = item.date || migratedMatch?.date || formatDisplayDate(publishedAt || createdAt);
  const readTime = meta.readTime || item.readTime || item.read_time || migratedMatch?.readTime || "5 min read";

  return {
    ...migratedMatch,
    ...item,
    ...meta,
    id: String(item.id || handle),
    blog_handle: blogHandle,
    handle,
    slug: handle,
    title: item.title || migratedMatch?.title || "Untitled Article",
    summary,
    excerpt: summary,
    body_html: cleanBody,
    content: cleanBody,
    category: resolvedCategory,
    category_slug: resolvedCategorySlug,
    date: formattedDate,
    readTime,
    tags: Array.isArray(item.tags) && item.tags.length > 0 ? item.tags : (Array.isArray(migratedMatch?.tags) ? migratedMatch.tags : []),
    image_url: imageUrl,
    image: imageUrl,
    featuredImage: imageUrl,
    published: status === "PUBLISHED",
    status,
    published_at: publishedAt,
    publishedAt: publishedAt || undefined,
    created_at: createdAt,
    updated_at: item.updated_at || createdAt,
    author: item.author || migratedMatch?.author || "A Frames Team",
    seoTitle: item.seo_title || meta.seoTitle || item.seoTitle || migratedMatch?.seoTitle || `${item.title || "Article"} | Guide`,
    metaDescription: item.seo_description || meta.metaDescription || item.metaDescription || summary,
    embeddedVideoUrl:
      meta.embeddedVideoUrl ||
      item.embeddedVideoUrl ||
      item.video_embed_url ||
      (item.youtube_video_id ? `https://www.youtube.com/watch?v=${item.youtube_video_id}` : "") ||
      migratedMatch?.embeddedVideoUrl ||
      "",
    keyTakeaways: meta.keyTakeaways || item.keyTakeaways || migratedMatch?.keyTakeaways,
  };
}

export async function getBombShelterBlogs(onlyPublished = true): Promise<BombShelterBlogPost[]> {
  const localList = readLocalBlogs();
  const migratedList = getMigratedArticles();
  const seenSlugs = new Set<string>();
  const merged: BombShelterBlogPost[] = [];

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("blog_posts")
        .select("*")
        .order("published_at", { ascending: false, nullsFirst: false });

      if (error) throw error;
      if (data && data.length > 0) {
        for (const row of data) {
          const mapped = mapDatabaseBlog(row);
          if (mapped.handle && !seenSlugs.has(mapped.handle)) {
            seenSlugs.add(mapped.handle);
            merged.push(mapped);
          }
        }
      }
    } catch (e) {
      console.warn("Supabase blog fetch error, falling back to local & migrated store:", e);
    }
  }

  for (const localItem of localList) {
    const mapped = mapDatabaseBlog(localItem);
    if (mapped.handle && !seenSlugs.has(mapped.handle)) {
      seenSlugs.add(mapped.handle);
      merged.push(mapped);
    }
  }

  for (const migItem of migratedList) {
    const mapped = mapDatabaseBlog(migItem);
    if (mapped.handle && !seenSlugs.has(mapped.handle)) {
      seenSlugs.add(mapped.handle);
      merged.push(mapped);
    }
  }

  merged.sort((a, b) => {
    const timeA = new Date(a.published_at || a.created_at || a.date || 0).getTime();
    const timeB = new Date(b.published_at || b.created_at || b.date || 0).getTime();
    return (isNaN(timeB) ? 0 : timeB) - (isNaN(timeA) ? 0 : timeA);
  });

  return onlyPublished ? merged.filter((blog) => blog.published) : merged;
}

function normalizeSlugForCompare(value: string): string {
  return String(value || "").toLowerCase().trim().replace(/^\/+|\/+$/g, "");
}

/**
 * Admin callers see every status (default). Public callers MUST pass `onlyPublished = true`.
 */
export async function getBombShelterBlogBySlug(
  slug: string,
  onlyPublished = false
): Promise<BombShelterBlogPost | null> {
  if (!slug) return null;
  let decoded: string;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    return null;
  }
  const cleanSlug = normalizeSlugForCompare(decoded);
  if (!cleanSlug) return null;
  const all = await getBombShelterBlogs(onlyPublished);
  return (
    all.find(
      (b) =>
        normalizeSlugForCompare(b.handle) === cleanSlug ||
        (b.slug && normalizeSlugForCompare(b.slug) === cleanSlug) ||
        String(b.id || "").toLowerCase() === cleanSlug
    ) || null
  );
}

export async function saveBombShelterBlog(
  blog: Partial<BombShelterBlogPost> & { title: string; handle: string },
  lookupId?: string
): Promise<BombShelterBlogPost> {
  const now = new Date().toISOString();
  const localList = readLocalBlogs();
  const targetKey = lookupId || blog.id || blog.handle;
  const idx = localList.findIndex(
    (b) => b.id === targetKey || b.handle === targetKey || (blog.id ? b.id === blog.id : false)
  );
  const rawStatus = String(blog.status || (blog.published === false ? "DRAFT" : "PUBLISHED")).toUpperCase();
  const status: "PUBLISHED" | "DRAFT" | "ARCHIVED" =
    rawStatus === "PUBLISHED" ? "PUBLISHED" : rawStatus === "ARCHIVED" ? "ARCHIVED" : "DRAFT";
  const isPublished = status === "PUBLISHED";
  const categorySlug = blog.category_slug || (blog.category ? blog.category.toLowerCase().replace(/[^a-z0-9]+/g, "-") : undefined);
  const blogHandle = blog.blog_handle || categorySlug || LEGACY_NEWS_BLOG_HANDLE;
  const summary = blog.excerpt ?? blog.summary ?? "";
  const rawContent = Array.isArray(blog.content) ? blog.content.join("\n") : (blog.content ?? blog.body_html ?? "");
  const { cleanBody } = unpackBlogBody(rawContent);
  const imageUrl = blog.featuredImage ?? blog.image_url ?? blog.image ?? "/images/hero-bunker.png";
  const publishedAt = isPublished ? (blog.publishedAt ?? blog.published_at ?? now) : null;

  const extraMeta = {
    status,
    introduction: blog.introduction,
    category: blog.category,
    category_slug: categorySlug,
    categories: blog.categories,
    readTime: blog.readTime,
    heroBackground: blog.heroBackground,
    imageAltText: blog.imageAltText,
    canonicalUrl: blog.canonicalUrl,
    sqft: blog.sqft,
    bedrooms: blog.bedrooms,
    bathrooms: blog.bathrooms,
    stories: blog.stories,
    hasLoft: blog.hasLoft,
    buildingStyle: blog.buildingStyle,
    buildType: blog.buildType,
    price: blog.price,
    qualityBadge: blog.qualityBadge,
    pullQuote: blog.pullQuote,
    pullQuoteAuthor: blog.pullQuoteAuthor,
    customFeatures: blog.customFeatures,
    embeddedVideoUrl: blog.embeddedVideoUrl,
  };

  const baseHandle = (blog.slug || blog.handle || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, "-");

  // Never overwrite a DIFFERENT post that already uses this handle: dedupe with a suffix.
  const selfIds = new Set<string>(
    [blog.id, lookupId, idx !== -1 ? localList[idx]?.id : undefined].filter((v): v is string => Boolean(v))
  );
  const isSelfHandle = (candidate: string) =>
    candidate === targetKey || (idx !== -1 && localList[idx]?.handle === candidate);
  const handleTaken = async (candidate: string): Promise<boolean> => {
    if (isSelfHandle(candidate)) return false;
    if (localList.some((b, i) => i !== idx && b.handle === candidate && !selfIds.has(b.id))) return true;
    if (isSupabaseConfigured()) {
      try {
        const { data } = await supabaseAdmin
          .from("blog_posts")
          .select("id")
          .eq("handle", candidate)
          .limit(1)
          .maybeSingle();
        if (data && !selfIds.has(String(data.id))) return true;
      } catch {}
    }
    return false;
  };
  let normalizedHandle = baseHandle;
  for (let n = 2; baseHandle && (await handleTaken(normalizedHandle)) && n < 50; n++) {
    normalizedHandle = `${baseHandle}-${n}`;
  }

  const newBlog: BombShelterBlogPost = {
    ...extraMeta,
    id: blog.id || `bs_blog_${Date.now()}`,
    blog_handle: blogHandle,
    handle: normalizedHandle,
    slug: normalizedHandle,
    title: blog.title.trim(),
    summary,
    excerpt: summary,
    body_html: cleanBody,
    content: cleanBody,
    tags: blog.tags || [],
    image_url: imageUrl,
    image: imageUrl,
    featuredImage: imageUrl,
    author: blog.author || "A Frames Team",
    status,
    published: isPublished,
    published_at: publishedAt || blog.created_at || now,
    publishedAt: publishedAt || blog.created_at || now,
    date: formatDisplayDate(publishedAt || blog.created_at || now),
    readTime: blog.readTime || "5 min read",
    seoTitle: blog.seoTitle || "",
    metaDescription: blog.metaDescription || "",
    embeddedVideoUrl: blog.embeddedVideoUrl || "",
    created_at: blog.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    try {
      const packedBody = packBlogBody(cleanBody, extraMeta);
      const payload = {
        blog_handle: blogHandle,
        handle: newBlog.handle,
        title: newBlog.title,
        body_html: packedBody,
        excerpt: summary,
        author: newBlog.author,
        tags: newBlog.tags,
        seo_title: blog.seoTitle ?? newBlog.seoTitle,
        seo_description: blog.metaDescription ?? newBlog.metaDescription,
        published_at: publishedAt,
        youtube_video_id: blog.youtube_video_id || extractYoutubeId(newBlog.embeddedVideoUrl || "") || null,
        thumbnail_url: imageUrl,
      };

      const isUuid = UUID_REGEX.test(String(targetKey || ""));
      let existing: { id: string } | null = null;
      if (isUuid) {
        const { data } = await supabaseAdmin.from("blog_posts").select("id").eq("id", targetKey!).maybeSingle();
        existing = data;
      }
      if (!existing && targetKey) {
        const { data } = await supabaseAdmin
          .from("blog_posts")
          .select("id")
          .eq("handle", targetKey)
          .limit(1)
          .maybeSingle();
        existing = data;
      }
      if (!existing && !targetKey) {
        const { data } = await supabaseAdmin
          .from("blog_posts")
          .select("id")
          .eq("handle", newBlog.handle)
          .limit(1)
          .maybeSingle();
        existing = data;
      }

      const result = existing
        ? await supabaseAdmin.from("blog_posts").update(payload).eq("id", existing.id).select("*").single()
        : await supabaseAdmin.from("blog_posts").insert(payload).select("*").single();
      if (!result.error && result.data) {
        const saved = mapDatabaseBlog(result.data);
        if (idx !== -1) localList[idx] = saved;
        else localList.unshift(saved);
        writeLocalBlogs(localList);
        return saved;
      }
    } catch (err) {
      console.warn("Supabase blog save fallback:", err);
    }
  }

  if (idx !== -1) localList[idx] = newBlog;
  else localList.unshift(newBlog);
  writeLocalBlogs(localList);
  return newBlog;
}

function extractYoutubeId(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) return parsed.pathname.slice(1) || null;
    if (parsed.searchParams.get("v")) return parsed.searchParams.get("v");
    const embedMatch = parsed.pathname.match(/\/embed\/([^/]+)/);
    return embedMatch?.[1] || null;
  } catch {
    return null;
  }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG_REGEX = /^[a-z0-9_-]{1,120}$/i;

export async function deleteBombShelterBlog(idOrHandle: string): Promise<boolean> {
  const target = idOrHandle?.trim();
  if (!target) return false;

  if (!UUID_REGEX.test(target) && !SLUG_REGEX.test(target)) {
    console.warn(`[BombShelter Security] Rejected blog deletion with invalid identifier syntax: ${target}`);
    return false;
  }

  if (isSupabaseConfigured()) {
    const existing = await getBombShelterBlogBySlug(target);
    let query = supabaseAdmin.from("blog_posts").delete();
    query = UUID_REGEX.test(target)
      ? query.eq("id", target)
      : query.eq("handle", existing ? existing.handle : target);
    const { error } = await query;
    if (error) throw error;
  }

  const localList = readLocalBlogs();
  const filtered = localList.filter((b) => b.id !== target && b.handle !== target);
  writeLocalBlogs(filtered);

  return true;
}
