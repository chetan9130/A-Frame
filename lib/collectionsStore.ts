import { brandedContent } from "@/config/brand";
import fs from "fs";
import path from "path";
import { unstable_noStore as noStore } from "next/cache";
import { COLLECTIONS, CollectionItem } from "../data/collections";
import { supabase, supabaseAdmin, isSupabaseConfigured } from "./supabase";
import { filterSafe } from "@/lib/safeFilter";

export type { CollectionItem };

export type CollectionRecord = CollectionItem & {
  id: string;
  handle?: string;
  title?: string;
  image?: string;
  bannerImage?: string;
  status?: string;
  tagline?: string;
  seoTitle?: string;
  metaDescription?: string;
  productCount?: number;
  productIds?: string[];
};

const DATA_DIR = path.join(process.cwd(), "data");
const COLLECTIONS_FILE = path.join(DATA_DIR, "custom_collections.json");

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

export function readLocalCollections(): CollectionRecord[] {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(COLLECTIONS_FILE)) {
      if (!process.env.VERCEL) {
        fs.writeFileSync(COLLECTIONS_FILE, JSON.stringify(COLLECTIONS, null, 2), "utf-8");
      }
      return COLLECTIONS.map((c) => ({
        ...c,
        id: c.slug,
        handle: c.slug,
        title: c.name,
        image: c.imageUrl,
        status: c.status || "PUBLISHED",
      }));
    }
    const data = fs.readFileSync(COLLECTIONS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    const list: CollectionItem[] =
      Array.isArray(parsed) && parsed.length > 0 ? parsed : COLLECTIONS;
    return list.map((c: any) => ({
      ...c,
      id: c.id || c.slug,
      handle: c.handle || c.slug,
      title: c.title || c.name,
      image: c.image || c.imageUrl,
      imageUrl: c.imageUrl || c.image,
      status: c.status || "PUBLISHED",
    }));
  } catch (error) {
    console.error("Error reading custom_collections.json:", error);
    return COLLECTIONS.map((c) => ({
      ...c,
      id: c.slug,
      handle: c.slug,
      title: c.name,
      image: c.imageUrl,
      status: c.status || "PUBLISHED",
    }));
  }
}

export function writeLocalCollections(collections: CollectionItem[]): void {
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(COLLECTIONS_FILE, JSON.stringify(collections, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to custom_collections.json:", error);
  }
}

export async function getBombShelterCollections(includeDrafts = false): Promise<CollectionRecord[]> {
  noStore();
  const localList = readLocalCollections();

  if (isSupabaseConfigured()) {
    try {
      const client = supabaseAdmin || supabase;
      let colQuery = client
        .from("collections")
        .select(
          "id, handle, title, description_html, image, banner_image, tagline, seo_title, seo_description, is_featured, published"
        )
        .order("is_featured", { ascending: false })
        .order("title", { ascending: true })
        .limit(150);

      if (!includeDrafts) {
        colQuery = colQuery.eq("published", true);
      }

      const { data, error } = await colQuery;
      if (error) throw new Error(`Could not load collections: ${error.message}`);

      const collectionIds = (data || []).map((c) => c.id);
      const memberships: Array<{ collection_id: string; product_id: string }> = [];

      if (collectionIds.length > 0) {
        for (let from = 0; ; from += 1000) {
          const { data: chunk, error: membershipError } = await client
            .from("product_collections")
            .select("collection_id, product_id")
            .in("collection_id", collectionIds)
            .range(from, from + 999);
          if (membershipError) {
            throw new Error(`Could not load collection products: ${membershipError.message}`);
          }
          if (!chunk || chunk.length === 0) break;
          memberships.push(...chunk);
          if (chunk.length < 1000) break;
        }
      }

      const { data: products, error: productError } = await client
        .from("products")
        .select("id, handle")
        .eq("status", "active")
        .limit(2000);
      if (productError)
        throw new Error(`Could not load active products: ${productError.message}`);

      const activeProductMap = new Map<string, string>();
      for (const p of products || []) {
        activeProductMap.set(p.id, p.handle || p.id);
      }

      const productCounts = new Map<string, number>();
      const productIdLists = new Map<string, string[]>();
      for (const membership of memberships) {
        if (activeProductMap.has(membership.product_id)) {
          productCounts.set(
            membership.collection_id,
            (productCounts.get(membership.collection_id) || 0) + 1
          );
          const list = productIdLists.get(membership.collection_id) || [];
          list.push(membership.product_id);
          const handle = activeProductMap.get(membership.product_id);
          if (handle && handle !== membership.product_id) list.push(handle);
          productIdLists.set(membership.collection_id, list);
        }
      }

      const dbRecords: CollectionRecord[] = (data || []).map((row) => {
        const item = brandedContent(row);
        const cleanDesc = (item.description_html || item.tagline || "")
          .replace(/<[^>]*>?/gm, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 220);
        const imageUrl = item.image || item.banner_image || "/images/affordable/hero.webp";
        const productCount = productCounts.get(item.id) || 0;
        return {
          id: item.id,
          handle: item.handle || item.id,
          title: item.title,
          slug: item.handle || item.id,
          name: item.title,
          badge: item.tagline || (item.is_featured ? "FEATURED" : "CURATED"),
          modelCount: `${productCount} Models`,
          productCount,
          productIds: productIdLists.get(item.id) || [],
          image: imageUrl,
          imageUrl,
          bannerImage: item.banner_image || "",
          description: cleanDesc || "Curated home, cabin, and house kit collection.",
          status: item.published === false ? "DRAFT" : "PUBLISHED",
          isFeatured: Boolean(item.is_featured),
          tagline: item.tagline || "",
          seoTitle: item.seo_title || "",
          metaDescription: item.seo_description || "",
        };
      });

      if (dbRecords.length > 0) {
        return dbRecords;
      }
      return localList;
    } catch (e) {
      console.warn("Supabase collections fetch warning, using local fallback:", e);
    }
  }

  return localList;
}

export async function getBombShelterCollectionBySlug(
  slug: string
): Promise<CollectionRecord | null> {
  const all = await getBombShelterCollections();
  const clean = slug.toLowerCase().trim();
  return (
    all.find(
      (c) =>
        c.slug.toLowerCase() === clean ||
        (c.id && c.id.toLowerCase() === clean) ||
        (c.handle && c.handle.toLowerCase() === clean)
    ) || null
  );
}

export async function saveBombShelterCollection(
  item: Partial<CollectionRecord> & { slug: string; name: string },
  lookupIdOrSlug?: string
): Promise<CollectionRecord> {
  const targetLookup = lookupIdOrSlug || item.id || item.slug;
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(targetLookup);
  const imageUrl = item.image || item.imageUrl || "/images/hillside-bunker.png";
  const status = item.status || "PUBLISHED";
  const isFeatured =
    item.isFeatured !== undefined ? Boolean(item.isFeatured) : item.badge === "FEATURED";

  let savedId = item.id || item.slug;

  if (isSupabaseConfigured()) {
    const payload: Record<string, any> = {
      handle: item.slug,
      title: item.name,
      description_html: item.description || item.tagline || "",
      image: imageUrl,
      banner_image: item.bannerImage || null,
      tagline: item.tagline ?? item.description ?? "",
      seo_title: item.seoTitle || null,
      seo_description: item.metaDescription || null,
      is_featured: isFeatured,
      published: status !== "DRAFT",
      updated_at: new Date().toISOString(),
    };

    let query = supabaseAdmin.from("collections").select("id");
    query = isUuid
      ? query.or(`id.eq.${filterSafe(targetLookup)},handle.eq.${filterSafe(targetLookup)}`)
      : query.eq("handle", targetLookup);
    const { data: existing, error: lookupError } = await query.maybeSingle();
    if (lookupError) throw new Error(`Could not check collection: ${lookupError.message}`);

    const result = existing?.id
      ? await supabaseAdmin
          .from("collections")
          .update(payload)
          .eq("id", existing.id)
          .select("id")
          .single()
      : await supabaseAdmin.from("collections").insert(payload).select("id").single();
    if (result.error || !result.data) {
      throw new Error(
        `Could not save collection: ${result.error?.message || "No row returned."}`
      );
    }
    savedId = result.data.id;

    // Sync assigned productIds if provided
    if (Array.isArray(item.productIds)) {
      const { error: clearError } = await supabaseAdmin
        .from("product_collections")
        .delete()
        .eq("collection_id", savedId);
      if (clearError) {
        throw new Error(`Could not update collection products: ${clearError.message}`);
      }
      if (item.productIds.length > 0) {
        const { data: matchedProducts } = await supabaseAdmin
          .from("products")
          .select("id, handle");
        const resolvedUuids = new Set<string>();
        for (const pid of item.productIds) {
          const match = (matchedProducts || []).find(
            (p: any) => p.id === pid || p.handle === pid
          );
          if (match?.id) resolvedUuids.add(match.id);
        }
        if (resolvedUuids.size > 0) {
          const { error: linkError } = await supabaseAdmin.from("product_collections").insert(
            Array.from(resolvedUuids).map((productId) => ({
              collection_id: savedId,
              product_id: productId,
            }))
          );
          if (linkError) {
            throw new Error(`Could not save collection products: ${linkError.message}`);
          }
        }
      }
    }
  }

  const record: CollectionRecord = {
    id: savedId,
    handle: item.slug,
    slug: item.slug,
    title: item.name,
    name: item.name,
    badge: isFeatured ? "FEATURED" : item.badge || "CURATED SUITE",
    modelCount: item.modelCount || `${item.productIds?.length || 0} Models`,
    productCount: item.productIds?.length ?? item.productCount ?? 0,
    productIds: item.productIds || [],
    image: imageUrl,
    imageUrl,
    bannerImage: item.bannerImage || "",
    description: item.description || item.tagline || "",
    tagline: item.tagline || "",
    status,
    isFeatured,
    seoTitle: item.seoTitle || "",
    metaDescription: item.metaDescription || "",
  };

  const list = readLocalCollections();
  const idx = list.findIndex((c) => c.slug === targetLookup || c.slug === item.slug || c.id === targetLookup);
  if (idx !== -1) list[idx] = record;
  else list.unshift(record);
  writeLocalCollections(list);
  return record;
}

export async function deleteBombShelterCollection(slugOrId: string): Promise<boolean> {
  const clean = slugOrId.trim();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

  if (isSupabaseConfigured()) {
    try {
      let collectionId: string | null = isUuid ? clean : null;
      if (!collectionId) {
        const { data: found } = await supabaseAdmin
          .from("collections")
          .select("id")
          .eq("handle", clean)
          .maybeSingle();
        collectionId = found?.id || null;
      }
      if (collectionId) {
        const { error: linkErr } = await supabaseAdmin
          .from("product_collections")
          .delete()
          .eq("collection_id", collectionId);
        if (linkErr) console.warn("Supabase product_collections cleanup warning:", linkErr.message);
      }
    } catch (err: any) {
      console.warn("Could not clean product_collections:", err?.message);
    }

    try {
      if (isUuid) {
        const { error: idErr } = await supabaseAdmin.from("collections").delete().eq("id", clean);
        if (idErr) console.warn("Supabase collection delete by ID warning:", idErr.message);
      }
      const { error: handleErr } = await supabaseAdmin.from("collections").delete().eq("handle", clean);
      if (handleErr) console.warn("Supabase collection delete by handle warning:", handleErr.message);
    } catch (err: any) {
      console.warn("Supabase collection delete warning:", err?.message);
    }
  }

  const list = readLocalCollections();
  writeLocalCollections(list.filter((c) => c.slug !== clean && c.id !== clean));
  return true;
}
