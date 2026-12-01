import { brandedContent } from "@/config/brand";
import fs from "fs";
import path from "path";
import { unstable_noStore as noStore } from "next/cache";
import { supabase, supabaseAdmin, isSupabaseConfigured } from "./supabase";

export interface FloorPlanItem {
  id: string;
  dbId?: string;
  title?: string;
  slug?: string;
  name: string;
  tagline?: string;
  description?: string;
  category: string;
  sqft: number;
  squareFeet?: number;
  square_feet?: number;
  bedrooms?: number;
  bathrooms?: number;
  stories?: number;
  dimensions: string;
  occupancy: string;
  rooms: string;
  imageUrl: string;
  previewImage?: string;
  preview_image?: string;
  gallery?: string[];
  desc: string;
  price?: number;
  salePrice?: number | null;
  sale_price?: number | null;
  filePath?: string | null;
  file_path?: string | null;
  blastRating?: string;
  fileFormat?: string;
  file_format?: string;
  isFeatured?: boolean;
  is_featured?: boolean;
  status?: string;
  seoTitle?: string;
  metaDescription?: string;
  displayOrder?: number;
  features?: string[];
  specs?: Record<string, string>;
  includedItems?: string[];
  included_items?: string[];
}

export const DEFAULT_FLOOR_PLANS: FloorPlanItem[] = [];

const DATA_DIR = path.join(process.cwd(), "data");
const PLANS_FILE = path.join(DATA_DIR, "custom_floor_plans.json");
let memoryFloorPlans: FloorPlanItem[] | null = null;

function ensureDataDirectory() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error("Error creating data directory:", err);
  }
}

export function readLocalFloorPlans(): FloorPlanItem[] {
  if (memoryFloorPlans) return memoryFloorPlans;
  try {
    ensureDataDirectory();
    if (!fs.existsSync(PLANS_FILE)) {
      return DEFAULT_FLOOR_PLANS;
    }
    const data = fs.readFileSync(PLANS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    if (Array.isArray(parsed)) {
      memoryFloorPlans = parsed;
      return parsed;
    }
    return DEFAULT_FLOOR_PLANS;
  } catch (error) {
    console.error("Error reading custom_floor_plans.json:", error);
    return DEFAULT_FLOOR_PLANS;
  }
}

export function writeLocalFloorPlans(plans: FloorPlanItem[]): void {
  memoryFloorPlans = plans;
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(PLANS_FILE, JSON.stringify(plans, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to custom_floor_plans.json:", error);
  }
}

export async function getBombShelterFloorPlans(onlyPublished = false): Promise<FloorPlanItem[]> {
  noStore();
  const localList = readLocalFloorPlans();

  if (isSupabaseConfigured()) {
    try {
      let query = (supabaseAdmin || supabase)
        .from("floor_plans")
        .select("*")
        .order("display_order", { ascending: true });

      if (onlyPublished) {
        query = query.eq("status", "PUBLISHED");
      }

      const { data, error } = await query;
      // A successful query is authoritative, even when it returns zero rows
      // (e.g. nothing published, or the last plan was deleted).
      if (!error && Array.isArray(data)) {
        return data.map((row) => {
          const item = brandedContent(row);
          const sqft = Number(item.square_feet) || 500;
          const bedrooms = item.bedrooms ?? 1;
          const bathrooms = item.bathrooms ?? 1;
          const preview = item.preview_image || "/images/cat-luxury-bunkers.png";
          return {
            id: item.slug || item.id,
            dbId: item.id,
            title: item.title,
            slug: item.slug || item.id,
            name: item.title,
            tagline: item.tagline || "",
            description: item.description || item.tagline || "",
            category: item.category || "Bomb Shelters",
            sqft,
            square_feet: sqft,
            squareFeet: sqft,
            dimensions: item.dimensions || "20x30 ft",
            occupancy: `${bedrooms} Bed / ${bathrooms} Bath`,
            rooms: `${bedrooms} Bedroom, ${bathrooms} Bath, Hardened Core`,
            imageUrl: preview,
            preview_image: preview,
            previewImage: preview,
            desc: item.description || item.tagline || "",
            price: Number(item.price ?? 495),
            salePrice: item.sale_price !== null && item.sale_price !== undefined ? Number(item.sale_price) : undefined,
            sale_price: item.sale_price,
            file_path: item.file_path,
            filePath: item.file_path,
            blastRating: "ASTM Tested / Cold-Formed Steel",
            fileFormat: item.file_format || "PDF + CAD (DWG)",
            file_format: item.file_format || "PDF + CAD (DWG)",
            bedrooms,
            bathrooms,
            stories: item.stories ?? 1,
            gallery: Array.isArray(item.gallery) ? item.gallery : [],
            isFeatured: !!item.is_featured,
            is_featured: !!item.is_featured,
            status: item.status || "PUBLISHED",
            seoTitle: item.seo_title || "",
            metaDescription: item.meta_description || "",
            displayOrder: item.display_order ?? 0,
            features: Array.isArray(item.features) ? item.features : [],
            specs: typeof item.specs === "object" && item.specs !== null ? item.specs : {},
            includedItems: Array.isArray(item.included_items) ? item.included_items : [],
            included_items: Array.isArray(item.included_items) ? item.included_items : [],
          };
        });
      }
      if (error) console.warn("Supabase floor_plans fetch fallback:", error.message);
    } catch (err) {
      console.warn("Supabase floor_plans fetch fallback:", err);
    }
  }

  return onlyPublished
    ? localList.filter((p) => p.status !== "DRAFT" && p.status !== "ARCHIVED")
    : localList;
}

export async function getBombShelterFloorPlanBySlug(slug: string, onlyPublished = false): Promise<FloorPlanItem | null> {
  const all = await getBombShelterFloorPlans(onlyPublished);
  const normalized = slug.toLowerCase().trim();
  const stripped = normalized.replace(/^the-/, "");

  return (
    all.find((p) => {
      const pId = (p.id || "").toLowerCase().trim();
      const pSlug = (p.slug || "").toLowerCase().trim();
      const pDbId = (p.dbId || "").toLowerCase().trim();

      return (
        pId === normalized ||
        pId.replace(/^the-/, "") === stripped ||
        pSlug === normalized ||
        pSlug.replace(/^the-/, "") === stripped ||
        pDbId === normalized
      );
    }) || null
  );
}

function parseNumericField(val: any, fallback: number): number {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string") {
    const cleaned = val.replace(/[^0-9.-]/g, "");
    const parsed = parseFloat(cleaned);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

export async function saveBombShelterFloorPlan(plan: FloorPlanItem, lookupId?: string): Promise<FloorPlanItem> {
  const targetKey = lookupId || plan.id || plan.slug;
  if (isSupabaseConfigured()) {
    const rawSalePrice =
      plan.salePrice !== undefined && plan.salePrice !== null && String(plan.salePrice).trim() !== ""
        ? parseNumericField(plan.salePrice, NaN)
        : NaN;
    const payload: Record<string, any> = {
      title: plan.title || plan.name,
      slug: plan.slug || plan.id,
      tagline: plan.tagline || "",
      description: plan.description || plan.desc || "",
      price: parseNumericField((plan as any).rawPrice ?? plan.price, 495),
      sale_price: Number.isFinite(rawSalePrice) ? rawSalePrice : null,
      preview_image: plan.previewImage || plan.imageUrl || "/images/hillside-bunker.png",
      gallery: Array.isArray(plan.gallery) ? plan.gallery : [],
      file_path: plan.filePath ?? plan.file_path ?? null,
      file_format: plan.fileFormat || plan.file_format || "PDF + CAD (DWG)",
      category: plan.category || "Modular Cabins",
      bedrooms: parseNumericField(plan.bedrooms, 1),
      bathrooms: parseNumericField(plan.bathrooms, 1),
      square_feet: parseNumericField(plan.squareFeet ?? plan.sqft, 400),
      dimensions: plan.dimensions || "10' W x 40' L",
      stories: parseNumericField(plan.stories, 1),
      status: plan.status || "PUBLISHED",
      is_featured: !!(plan.isFeatured ?? plan.is_featured),
      seo_title: plan.seoTitle || null,
      meta_description: plan.metaDescription || null,
    };
    // Columns that are read from the row; written too so edits persist. If the
    // table lacks one of them we retry without (see below).
    const extraPayload: Record<string, any> = {
      features: Array.isArray(plan.features) ? plan.features : [],
      specs: plan.specs && typeof plan.specs === "object" ? plan.specs : {},
      included_items: Array.isArray(plan.includedItems)
        ? plan.includedItems
        : Array.isArray(plan.included_items)
          ? plan.included_items
          : [],
    };
    if (plan.displayOrder !== undefined && plan.displayOrder !== null && Number.isFinite(Number(plan.displayOrder))) {
      extraPayload.display_order = Number(plan.displayOrder);
    }

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(targetKey));
    let existing: { id: string } | null = null;
    if (isUuid) {
      const { data } = await supabaseAdmin.from("floor_plans").select("id").eq("id", targetKey).maybeSingle();
      existing = data;
    }
    if (!existing && targetKey) {
      const { data } = await supabaseAdmin.from("floor_plans").select("id").eq("slug", targetKey).maybeSingle();
      existing = data;
    }
    if (!existing && payload.slug) {
      const { data } = await supabaseAdmin.from("floor_plans").select("id").eq("slug", payload.slug).maybeSingle();
      existing = data;
    }

    const run = (body: Record<string, any>) =>
      existing?.id
        ? supabaseAdmin.from("floor_plans").update(body).eq("id", existing.id).select("*").single()
        : supabaseAdmin.from("floor_plans").insert(body).select("*").single();

    let result = await run({ ...payload, ...extraPayload });
    if (result.error && /column|schema cache/i.test(result.error.message || "")) {
      console.warn("floor_plans table is missing optional columns; saving without them:", result.error.message);
      result = await run(payload);
    }
    if (result.error || !result.data) {
      throw new Error(`Floor plan could not be saved to the website database: ${result.error?.message || "No row returned."}`);
    }
    return {
      ...plan,
      id: result.data.slug || result.data.id,
      dbId: result.data.id,
      slug: result.data.slug || result.data.id,
    };
  }

  const plans = [...readLocalFloorPlans()];
  const idx = plans.findIndex(
    (p) => p.id === targetKey || p.slug === targetKey || p.id === plan.id || p.slug === plan.slug
  );
  if (idx !== -1) plans[idx] = plan;
  else plans.unshift(plan);
  writeLocalFloorPlans(plans);
  return plan;
}

export async function deleteBombShelterFloorPlan(id: string): Promise<boolean> {
  const clean = id.trim();
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

  if (isSupabaseConfigured()) {
    try {
      if (isUuid) {
        const { error: idErr } = await supabaseAdmin.from("floor_plans").delete().eq("id", clean);
        if (idErr) console.warn("Supabase floor_plan delete by ID warning:", idErr.message);
      }
      const { error: slugErr } = await supabaseAdmin.from("floor_plans").delete().eq("slug", clean);
      if (slugErr) console.warn("Supabase floor_plan delete by slug warning:", slugErr.message);
    } catch (err) {
      console.warn("Supabase floor_plan delete fallback:", err);
    }
  }

  const plans = readLocalFloorPlans();
  writeLocalFloorPlans(plans.filter((p) => p.id !== clean && p.slug !== clean && p.dbId !== clean));
  return true;
}
