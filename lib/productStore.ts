import { brandedContent } from "@/config/brand";
import fs from "fs";
import path from "path";
import { unstable_noStore as noStore } from "next/cache";
import { supabase, supabaseAdmin, isSupabaseConfigured } from "./supabase";
import { FEATURED_MODELS, ProductModel } from "../data/products";
import { getCategoryByProductType } from "../config/catalog-category-map";
import { filterSafe } from "@/lib/safeFilter";

export const BOMBSHELTER_VENDOR = "BombShelters.com";

const DATA_DIR = path.join(process.cwd(), "data");
const PRODUCTS_FILE = path.join(DATA_DIR, "custom_products.json");

export function usesSupabaseProductCatalog(): boolean {
  return process.env.PRODUCT_CATALOG_SOURCE !== "local" && isSupabaseConfigured();
}

function ensureDataDirectory() {
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error("Error creating BombShelter data directory:", err);
  }
}

export function readLocalProducts(): ExtendedProductModel[] {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(PRODUCTS_FILE)) {
      if (!process.env.VERCEL) {
        fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(FEATURED_MODELS, null, 2), "utf-8");
      }
      return FEATURED_MODELS;
    }
    const data = fs.readFileSync(PRODUCTS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : FEATURED_MODELS;
  } catch (error) {
    console.error("Error reading BombShelter custom_products.json:", error);
    return FEATURED_MODELS;
  }
}

export function writeLocalProducts(products: ProductModel[]): void {
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to BombShelter custom_products.json:", error);
  }
}

export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number | null;
  sku?: string | null;
}

export interface CustomizableOption {
  id: string;
  name: string;
  price: number;
  description: string;
  category?: string;
}

export interface ExtendedProductModel extends ProductModel {
  slug?: string;
  title?: string;
  status?: string;
  isPublished?: boolean;
  isFeatured?: boolean;
  startingPrice?: number;
  metaDescription?: string | null;
  primaryImage?: string;
  sqft?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  stories?: number | null;
  dimensions?: string | null;
  primaryImageUrl?: string;
  mediaGallery?: { url: string; alt?: string; position?: number }[];
  gallery?: string[];
  seoTitle?: string | null;
  seoDescription?: string | null;
  variants?: ProductVariant[];
  customizableOptions?: CustomizableOption[];
  floorPlanImage?: string | null;
  frameType?: string | null;
  blastRating?: string | null;
  windRating?: string | null;
  snowLoad?: string | null;
  warranty?: string | null;
  filtrationSystem?: string | null;
  occupancyCapacity?: string | null;
  powerSystem?: string | null;
  architecturalStyle?: string | null;
  roofPitch?: string | null;
  series?: string | null;
  displayOrder?: number | null;
  imageAltText?: string | null;
  canonicalUrl?: string | null;
  videoUrl?: string | null;
  videoDuration?: string | null;
  specsList?: { label: string; value: string }[];
  collectionIds?: string[];
  tagline?: string;
  tags?: string[];
}

const DEFAULT_DEFENSE_UPGRADES: CustomizableOption[] = [
  {
    id: "opt-nbc-air",
    name: "Swiss Lunor NBC Air Filtration Matrix",
    price: 8500,
    description:
      "99.99% particulate & gas scrubbing with manual hand-crank failover and positive pressure overpressure valve.",
    category: "Life Support",
  },
  {
    id: "opt-blast-door",
    name: "10-PSI Sub-Surface Blast Door & Compression Hatch",
    price: 6400,
    description:
      "Military-grade 3/8-inch solid steel with airtight multi-point compression dogging latches and gas seal.",
    category: "Hardening",
  },
  {
    id: "opt-solar-emp",
    name: "Off-Grid Solar + LiFePO4 Battery & EMP Shield",
    price: 14900,
    description:
      "10kWh shielded lithium storage, dual MPPT inverters, and MIL-STD-188-125 EMP protective Faraday enclosure.",
    category: "Power",
  },
  {
    id: "opt-escape-tunnel",
    name: "Secondary Concealed Escape Tunnel (30ft)",
    price: 4900,
    description:
      "Corrugated steel crawlway with quick-exit counterweighted surface hatch and interior cam-lock.",
    category: "Safety",
  },
  {
    id: "opt-water-filtration",
    name: "500-Gal Subterranean Potable Water Tank & Reverse Osmosis",
    price: 3800,
    description:
      "Heavy-duty food-grade poly tank with 12V pressure pump and multi-stage ultraviolet filtration.",
    category: "Life Support",
  },
  {
    id: "opt-decon-shower",
    name: "Airlock Decontamination Mist Station & Sump",
    price: 2900,
    description:
      "Entryway containment airlock shower with chemical neutralizing washdown and dedicated graywater sump.",
    category: "Sanitation",
  },
];

function findSpec(specsList: { label: string; value: string }[], label: string): string | undefined {
  return specsList.find((s) => s.label?.toLowerCase() === label.toLowerCase())?.value;
}

function mapDatabaseRowToModel(row: any): ExtendedProductModel {
  const item = brandedContent(row);
  const rawVariants = item.product_variants || [];
  const media = item.product_media || [];
  const sortedMedia = [...media].sort((a: any, b: any) => (a.position || 0) - (b.position || 0));
  const imageMedia = sortedMedia.filter((m: any) => !m.media_type || m.media_type === "image");
  const productTags: string[] = Array.isArray(item.tags) ? item.tags.map(String) : [];
  const tagline = productTags.find((tag) => tag.startsWith("tagline:"))?.slice("tagline:".length);

  const lowestPrice =
    item.starting_price !== null &&
    item.starting_price !== undefined &&
    Number(item.starting_price) > 0
      ? Number(item.starting_price)
      : rawVariants.length > 0
        ? (() => {
            const positive = rawVariants
              .map((v: any) => Number(v.price || 0))
              .filter((p: number) => Number.isFinite(p) && p > 0);
            return positive.length > 0 ? Math.min(...positive) : 0;
          })()
        : 0;

  const mainImage =
    item.primary_image_url || imageMedia[0]?.source_url || "/images/hillside-bunker.png";

  const galleryList = Array.from(
    new Set([mainImage, ...imageMedia.map((m: any) => m.source_url)].filter(Boolean))
  );

  const defaultSpecsList = [
    { label: "Structural Shell", value: "A36 Cold-Formed Structural Carbon Steel" },
    { label: "Blast Overpressure", value: "10 - 25 PSI Blast Certified (FEMA 361 Standard)" },
    { label: "Wind Load Tolerance", value: "250+ MPH EF5 Tornado Rated" },
    { label: "Burial Depth Rating", value: "Up to 12 Feet Soil Cover Depth" },
    { label: "Protective Coating", value: "Polyurethane Coal Tar Epoxy / Marine Zinc Primer" },
    { label: "Life Support Compatibility", value: "Positive Pressure NBC Air Matrix Ready" },
    { label: "Foundation Standard", value: "Sub-surface Monolithic Concrete Slab" },
  ];
  const rawSpecs: { label: string; value: string }[] =
    Array.isArray(item.specs) && item.specs.length > 0 ? item.specs : defaultSpecsList;

  // Check if any media or spec is a floor plan / blueprint
  const blueprintMedia = sortedMedia.find((m: any) => {
    const url = String(m.source_url || "").toLowerCase().split(/[?#]/)[0];
    return /(^|[^a-z0-9])(floor[-_ ]?plan|blueprint|schematic|cad|layout)([^a-z0-9]|$)/.test(url);
  });
  const floorPlanImage =
    findSpec(rawSpecs, "Floor Plan Image") ||
    (blueprintMedia ? blueprintMedia.source_url : null);

  getCategoryByProductType(item.product_type || "");
  const badgeText =
    item.product_type === "Prefab Homes"
      ? "PREFAB"
      : item.product_type === "Bomb Shelters"
        ? "BUNKER"
        : item.product_type?.toUpperCase() || "SHELTER";

  const badgeColors: ("green" | "gold" | "blue" | "red" | "purple")[] = [
    "green",
    "gold",
    "blue",
    "red",
    "purple",
  ];
  const colorIndex =
    Math.abs(
      (item.title || "")
        .split("")
        .reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0)
    ) % badgeColors.length;
  const badgeColor = badgeColors[colorIndex];

  const savedOccupancy = findSpec(rawSpecs, "Occupancy Capacity");
  let capacity = savedOccupancy || "";
  if (!capacity) {
    if (item.sqft) {
      capacity = `${item.sqft} Sq Ft`;
    } else if (item.bedrooms) {
      capacity = `${Number(item.bedrooms)} Bed${Number(item.bedrooms) > 1 ? "s" : ""}`;
    }
  }

  let specs = "";
  if (item.bedrooms && item.bathrooms) {
    specs = `${Number(item.bedrooms)} Bed / ${Number(item.bathrooms)} Bath`;
  } else if (item.sqft) {
    specs = `${item.sqft} Sq Ft`;
  } else if (item.dimensions) {
    specs = item.dimensions;
  }

  let features: string[] = [
    "Structural Steel Frame",
    "Engineered Certified",
    "Turnkey Fabrication",
    "Nationwide Delivery",
  ];
  if (Array.isArray(item.features) && item.features.length > 0) {
    features = item.features.map(String);
  } else if (typeof item.features === "string") {
    try {
      const parsed = JSON.parse(item.features);
      if (Array.isArray(parsed)) features = parsed.map(String);
    } catch {}
  }

  let variants: ProductVariant[] = [];
  if (Array.isArray(rawVariants) && rawVariants.length > 0) {
    variants = rawVariants.map((v: any) => ({
      id: String(v.id),
      title: v.title || "Standard Package",
      price: Number(v.price) > 0 ? Number(v.price) : lowestPrice,
      compareAtPrice: v.compare_at_price ? Number(v.compare_at_price) : null,
      sku: v.sku || null,
    }));
  } else {
    variants = [
      {
        id: `${item.handle || item.id}-std`,
        title: "Standard Hardened Shell",
        price: lowestPrice,
        sku: "STD-SHELL",
      },
      {
        id: `${item.handle || item.id}-fortified`,
        title: "Fortified Package (Electrical & HVAC)",
        price: Math.round(lowestPrice * 1.18),
        sku: "FORT-HVAC",
      },
      {
        id: `${item.handle || item.id}-turnkey`,
        title: "Turnkey Luxury Life Support (NBC + Solar)",
        price: Math.round(lowestPrice * 1.35),
        sku: "TURN-NBC",
      },
    ];
  }

  // Filter out internal metadata labels from public specsList display while keeping them accessible on model properties
  const internalSpecLabels = new Set([
    "floor plan image",
    "canonical url",
    "image alt text",
    "display order",
  ]);
  const publicSpecsList = rawSpecs.filter(
    (s) => s.label && !internalSpecLabels.has(s.label.toLowerCase())
  );

  return {
    id: item.handle || item.id,
    slug: item.handle || item.id,
    name: item.title,
    title: item.title,
    startingPrice: lowestPrice,
    price: lowestPrice > 0 ? `$${lowestPrice.toLocaleString("en-US")}` : "Call for Quote",
    rawPrice: lowestPrice,
    status: item.status || "active",
    isPublished: item.status === "active",
    isFeatured: Boolean(item.is_featured),
    primaryImage: mainImage,
    badge: {
      text: badgeText,
      color: badgeColor,
    },
    capacity,
    specs,
    features,
    imageUrl: mainImage,
    category: item.product_type || "Bomb Shelters",
    description: item.description_html || "",
    sqft: item.sqft,
    bedrooms: item.bedrooms,
    bathrooms: item.bathrooms,
    stories: item.stories,
    dimensions: item.dimensions,
    primaryImageUrl: mainImage,
    gallery: galleryList,
    mediaGallery: imageMedia.map((m: any) => ({
      url: m.source_url,
      alt: m.alt_text || item.title,
      position: m.position,
    })),
    seoTitle: item.seo_title,
    seoDescription: item.seo_description,
    metaDescription: item.seo_description,
    tagline,
    tags: productTags,
    videoUrl: sortedMedia.find((m: any) => m.media_type === "video")?.source_url || undefined,
    collectionIds: (item.product_collections || [])
      .map((c: any) => c.collection_id)
      .filter(Boolean),
    variants,
    customizableOptions: DEFAULT_DEFENSE_UPGRADES,
    floorPlanImage,
    frameType:
      findSpec(rawSpecs, "Structural Shell") || "A36 Cold-Formed Structural Steel",
    blastRating:
      findSpec(rawSpecs, "Blast Overpressure") || "10 - 25 PSI Blast Rated",
    windRating:
      findSpec(rawSpecs, "Wind Load Tolerance") || "250+ MPH Wind Load",
    snowLoad:
      findSpec(rawSpecs, "Snow Load") || "75 PSF Ground Snow Load",
    warranty:
      findSpec(rawSpecs, "Warranty") || "50-Year Structural Steel Guarantee",
    filtrationSystem:
      findSpec(rawSpecs, "Filtration System") || "Positive Pressure NBC Air Matrix Ready",
    occupancyCapacity:
      savedOccupancy || capacity,
    powerSystem:
      findSpec(rawSpecs, "Power System") || "110V/240V Grid + Solar / LiFePO4 Ready",
    architecturalStyle:
      findSpec(rawSpecs, "Architectural Style") || "Subterranean Hardened",
    roofPitch:
      findSpec(rawSpecs, "Roof Pitch") || "Reinforced Arch / Flat",
    series:
      findSpec(rawSpecs, "Series") || "Defense Series",
    canonicalUrl: findSpec(rawSpecs, "Canonical URL") || null,
    imageAltText: findSpec(rawSpecs, "Image Alt Text") || imageMedia[0]?.alt_text || item.title,
    displayOrder: Number(findSpec(rawSpecs, "Display Order") || 0),
    specsList: publicSpecsList,
  };
}

/**
 * Get all BombShelter products from the database
 */
export async function getBombShelterProducts(onlyActive = true): Promise<ExtendedProductModel[]> {
  noStore();
  if (usesSupabaseProductCatalog()) {
    try {
      let query = (supabaseAdmin || supabase)
        .from("products")
        .select(`
          id,
          title,
          handle,
          description_html,
          vendor,
          product_type,
          status,
          starting_price,
          sqft,
          bedrooms,
          bathrooms,
          stories,
          dimensions,
          primary_image_url,
          features,
          specs,
          tags,
          is_featured,
          seo_title,
          seo_description,
          product_variants ( id, price, compare_at_price, sku, title ),
          product_media ( source_url, alt_text, position, media_type ),
          product_collections ( collection_id )
        `)
        .order("title", { ascending: true });

      if (onlyActive) {
        query = query.eq("status", "active");
      }

      const { data, error } = await query;

      if (!error && Array.isArray(data)) {
        return data.map(mapDatabaseRowToModel);
      } else if (error) {
        console.warn("Supabase products fetch warning, retrying lightweight query:", error.message);
        let lightQuery = (supabaseAdmin || supabase)
          .from("products")
          .select("id,title,handle,description_html,vendor,product_type,status,starting_price,sqft,bedrooms,bathrooms,stories,dimensions,primary_image_url,features,specs,tags,is_featured,seo_title,seo_description")
          .order("title", { ascending: true });
        if (onlyActive) lightQuery = lightQuery.eq("status", "active");
        const { data: lightData, error: lightErr } = await lightQuery;
        if (!lightErr && Array.isArray(lightData)) {
          return lightData.map(mapDatabaseRowToModel);
        }
      }
    } catch (e) {
      console.warn("Supabase products fetch error, returning fallback:", e);
    }
  }

  return brandedContent(readLocalProducts())
    .filter((p) => !onlyActive || (p.isPublished !== false && (!p.status || p.status === "active")))
    .map((p) => ({
    ...p,
    startingPrice: p.rawPrice,
    primaryImageUrl: p.primaryImageUrl || p.imageUrl,
    gallery: p.gallery?.length ? p.gallery : [p.imageUrl],
    mediaGallery: p.mediaGallery?.length ? p.mediaGallery : (p.gallery?.length ? p.gallery : [p.imageUrl]).map((url) => ({ url, alt: p.name })),
    variants: [
      { id: `${p.id}-std`, title: "Standard Shell Package", price: p.rawPrice, sku: "STD-SHELL" },
      {
        id: `${p.id}-fortified`,
        title: "Fortified Package (Electrical & HVAC)",
        price: Math.round(p.rawPrice * 1.18),
        sku: "FORT-HVAC",
      },
      {
        id: `${p.id}-turnkey`,
        title: "Turnkey Luxury Life Support (NBC + Solar)",
        price: Math.round(p.rawPrice * 1.35),
        sku: "TURN-NBC",
      },
    ],
    customizableOptions: DEFAULT_DEFENSE_UPGRADES,
    frameType: "A36 Cold-Formed Structural Steel",
    blastRating: "10 - 25 PSI Blast Rated",
    windRating: "250+ MPH Wind Load",
    snowLoad: "75 PSF Ground Snow Load",
    warranty: "50-Year Structural Steel Guarantee",
    specsList: [
      { label: "Structural Shell", value: "A36 Cold-Formed Structural Carbon Steel" },
      { label: "Blast Overpressure", value: "10 - 25 PSI Blast Certified (FEMA 361 Standard)" },
      { label: "Wind Load Tolerance", value: "250+ MPH EF5 Tornado Rated" },
      { label: "Burial Depth Rating", value: "Up to 12 Feet Soil Cover Depth" },
      { label: "Protective Coating", value: "Polyurethane Coal Tar Epoxy / Marine Zinc Primer" },
      { label: "Life Support Compatibility", value: "Positive Pressure NBC Air Matrix Ready" },
      { label: "Foundation Standard", value: "Sub-surface Monolithic Concrete Slab" },
    ],
  }));
}

/**
 * Get products filtered by product_type matching a navbar category
 */
export async function getProductsByCategory(
  productType: string,
  limit = 500
): Promise<ExtendedProductModel[]> {
  noStore();
  const cleanType = productType.trim().toLowerCase();

  if (cleanType.includes("under $100k") || cleanType.includes("under 100k")) {
    const all = await getBombShelterProducts(true);
    return all
      .filter((p) => (p.rawPrice || 0) > 0 && (p.rawPrice || 0) <= 100000)
      .sort((a, b) => (a.rawPrice || 0) - (b.rawPrice || 0))
      .slice(0, limit);
  }

  if (usesSupabaseProductCatalog()) {
    try {
      // Map category routes to their curated collection handles when available
      const COLLECTION_HANDLE_MAP: Record<string, string> = {
        "prefab homes": "prefab-homes",
        "modular homes": "modular-homes",
        "cabins": "amish-built-modular-cabins",
        "modular cabins": "amish-built-modular-cabins",
        "tiny homes": "tiny-homes",
        "park models": "park-models",
        "adus & granny pods": "granny-pods",
        "a-frames": "a-frames",
        "barndominiums": "barndominiums",
        "house kits": "house-kits",
        "budget house kits": "house-kits",
        "sip homes": "sip-homes",
        "steel house kits": "steel-house-kits",
        "commercial modular buildings": "commercial-modular-buildings",
        "bomb shelters": "bomb-shelters",
      };

      const mappedHandle = COLLECTION_HANDLE_MAP[cleanType];
      if (mappedHandle) {
        const client = supabaseAdmin || supabase;
        const { data: colRow } = await client
          .from("collections")
          .select("id")
          .eq("handle", mappedHandle)
          .eq("published", true)
          .maybeSingle();

        if (colRow?.id) {
          const { data: memberRows } = await client
            .from("product_collections")
            .select("product_id")
            .eq("collection_id", colRow.id)
            .limit(1000);

          const memberIds = (memberRows || []).map((r: any) => r.product_id).filter(Boolean);
          const selectFields = `
                id,
                title,
                handle,
                description_html,
                product_type,
                status,
                starting_price,
                sqft,
                bedrooms,
                bathrooms,
                stories,
                dimensions,
                primary_image_url,
                features,
                specs,
                tags,
                is_featured,
                created_at,
                seo_title,
                seo_description,
                product_variants ( id, price, compare_at_price, sku, title ),
                product_media ( source_url, alt_text, position, media_type ),
                product_collections ( collection_id )
              `;

          if (memberIds.length > 0) {
            const { data: colProducts, error: colProdErr } = await client
              .from("products")
              .select(selectFields)
              .eq("status", "active")
              .in("id", memberIds)
              .order("created_at", { ascending: false, nullsFirst: false })
              .order("starting_price", { ascending: true, nullsFirst: false })
              .limit(limit);

            if (!colProdErr && Array.isArray(colProducts) && colProducts.length > 0) {
              // For Modular Homes, show ONLY active residential products with "Modular" in the
              // title (excluding bomb shelters/bunkers/commercial), and prioritize "Modular Home"
              // / "Modular Residence" / "Modular Villa" products at the very top, newest first.
              if (mappedHandle === "modular-homes") {
                const { data: extraModular } = await client
                  .from("products")
                  .select(selectFields)
                  .eq("status", "active")
                  .ilike("title", "%Modular%")
                  .not("product_type", "ilike", "%Bomb%")
                  .not("product_type", "ilike", "%Shelter%")
                  .not("product_type", "ilike", "%Bunker%")
                  .not("product_type", "ilike", "%Commercial%")
                  .not("title", "ilike", "%Bunker%")
                  .not("title", "ilike", "%Bomb%")
                  .order("created_at", { ascending: false, nullsFirst: false })
                  .limit(limit);

                const seen = new Set<string>();
                const merged: any[] = [];
                for (const row of [...colProducts, ...(extraModular || [])]) {
                  if (!row?.id || seen.has(row.id)) continue;
                  const titleStr = String(row.title || "");
                  const typeStr = String(row.product_type || "");
                  if (!/modular/i.test(titleStr)) continue;
                  if (/(bomb|bunker|shelter|commercial)/i.test(`${typeStr} ${titleStr}`)) continue;
                  seen.add(row.id);
                  merged.push(row);
                }

                const modularRank = (row: any) => {
                  const t = String(row.title || "");
                  if (/modular\s+home/i.test(t)) return 0;
                  if (/modular\s+(residence|house|villa|estate)/i.test(t)) return 1;
                  if (String(row.product_type || "").toLowerCase() === "modular homes") return 2;
                  return 3;
                };

                merged.sort((a, b) => {
                  const ra = modularRank(a);
                  const rb = modularRank(b);
                  if (ra !== rb) return ra - rb;
                  const ta = a.created_at ? Date.parse(a.created_at) : 0;
                  const tb = b.created_at ? Date.parse(b.created_at) : 0;
                  if (ta !== tb) return tb - ta;
                  const pa = Number(a.starting_price ?? Number.MAX_SAFE_INTEGER);
                  const pb = Number(b.starting_price ?? Number.MAX_SAFE_INTEGER);
                  return pa - pb;
                });
                return merged.slice(0, limit).map(mapDatabaseRowToModel);
              }

              return colProducts.map(mapDatabaseRowToModel);
            }
          }
        }
      }

      let query = (supabaseAdmin || supabase)
        .from("products")
        .select(`
          id,
          title,
          handle,
          description_html,
          product_type,
          status,
          starting_price,
          sqft,
          bedrooms,
          bathrooms,
          stories,
          dimensions,
          primary_image_url,
          features,
          specs,
          tags,
          is_featured,
          seo_title,
          seo_description,
          product_variants ( id, price, compare_at_price, sku, title ),
          product_media ( source_url, alt_text, position, media_type ),
          product_collections ( collection_id )
        `)
        .eq("status", "active");

      if (
        cleanType.includes("bomb") ||
        cleanType.includes("shelter") ||
        cleanType.includes("bunker")
      ) {
        query = query.or(
          "product_type.ilike.%Bomb%,product_type.ilike.%Shelter%,product_type.ilike.%Bunker%,title.ilike.%Bomb%,title.ilike.%Bunker%"
        );
      } else if (cleanType.includes("modular-home") || cleanType.includes("modular home") || cleanType === "modular") {
        query = query.eq("product_type", "Modular Homes");
      } else if (cleanType.includes("modular cabin") || cleanType.includes("cabin")) {
        query = query.or(
          "product_type.ilike.%Cabin%,title.ilike.%Cabin%"
        ).not("product_type", "ilike", "%Bomb%");
      } else if (cleanType.includes("prefab")) {
        query = query.or(
          "product_type.ilike.%Prefab%,title.ilike.%Prefab%,handle.ilike.%Prefab%"
        ).not("product_type", "ilike", "%Bomb%");
      } else if (cleanType.includes("barndo")) {
        query = query.or(
          "product_type.ilike.%Barndo%,title.ilike.%Barndo%"
        );
      } else if (cleanType.includes("steel house kit") || cleanType.includes("steel kit")) {
        query = query.or(
          "product_type.ilike.%Steel House Kit%,product_type.ilike.%Steel%,title.ilike.%Steel%"
        );
      } else if (cleanType.includes("sip")) {
        query = query.or(
          "product_type.ilike.%SIP%,title.ilike.%SIP%"
        );
      } else if (cleanType.includes("house kit")) {
        query = query.or(
          "product_type.ilike.%House Kit%,title.ilike.%House Kit%"
        );
      } else if (cleanType.includes("tiny")) {
        query = query.or(
          "product_type.ilike.%Tiny%,title.ilike.%Tiny%"
        );
      } else if (cleanType.includes("park model")) {
        query = query.or(
          "product_type.ilike.%Park Model%,title.ilike.%Park Model%"
        );
      } else if (cleanType.includes("adu") || cleanType.includes("granny")) {
        query = query.or(
          "product_type.ilike.%ADU%,product_type.ilike.%Granny%,title.ilike.%ADU%,title.ilike.%Granny%"
        );
      } else if (cleanType.includes("a-frame") || cleanType.includes("aframe")) {
        query = query.or(
          "product_type.ilike.%A-Frame%,product_type.ilike.%AFrame%,title.ilike.%A-Frame%,title.ilike.%AFrame%"
        );
      } else if (cleanType.includes("commercial")) {
        query = query.or(
          "product_type.ilike.%Commercial%,title.ilike.%Commercial%"
        );
      } else if (cleanType.includes("storage")) {
        query = query.or(
          "product_type.ilike.%Storage%,title.ilike.%Storage%"
        );
      } else {
        query = query.ilike("product_type", `%${productType.trim()}%`);
      }

      query = query
        .order("created_at", { ascending: false, nullsFirst: false })
        .order("starting_price", { ascending: true, nullsFirst: false })
        .limit(limit);

      const { data, error } = await query;

      if (!error && Array.isArray(data)) {
        // A category with zero products legitimately returns [].
        return data.map(mapDatabaseRowToModel);
      }
      if (error) console.warn("Error fetching products by category:", error.message);
    } catch (e) {
      console.warn("Error fetching products by category:", e);
    }
  }

  const all = await getBombShelterProducts(true);
  const matched = all.filter((p) => p.category.toLowerCase().includes(cleanType));
  return matched.slice(0, limit);
}

/**
 * Get a single BombShelter product by ID or handle
 */
export async function getBombShelterProductById(
  idOrSlug: string,
  // Admin callers see drafts (default). Public callers MUST pass `true`.
  onlyActive = false
): Promise<ExtendedProductModel | null> {
  noStore();
  if (usesSupabaseProductCatalog()) {
    try {
      const clean = idOrSlug.trim();
      const isUuid =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
      let query = (supabaseAdmin || supabase)
        .from("products")
        .select(`
          id,
          title,
          handle,
          description_html,
          product_type,
          status,
          starting_price,
          sqft,
          bedrooms,
          bathrooms,
          stories,
          dimensions,
          primary_image_url,
          features,
          specs,
          tags,
          is_featured,
          seo_title,
          seo_description,
          product_variants ( id, price, compare_at_price, sku, title ),
          product_media ( source_url, alt_text, position, media_type ),
          product_collections ( collection_id )
        `);

      if (isUuid) {
        query = query.or(`handle.eq.${filterSafe(clean)},id.eq.${filterSafe(clean)}`);
      } else {
        query = query.or(`handle.eq.${filterSafe(clean)}`);
      }

      if (onlyActive) {
        query = query.eq("status", "active");
      }

      const { data, error } = await query.maybeSingle();

      if (!error && data) return mapDatabaseRowToModel(data);
    } catch (e) {
      console.warn("Supabase single product fetch error:", e);
    }
  }

  const all = (await getBombShelterProducts(false)).filter(
    (p) => !onlyActive || (p.status === "active" && p.isPublished !== false) || (p.status === undefined && p.isPublished !== false)
  );
  const normalized = idOrSlug.toLowerCase().trim();
  return (
    all.find(
      (p) =>
        p.id.toLowerCase() === normalized ||
        p.id === idOrSlug ||
        (p.slug && p.slug.toLowerCase() === normalized)
    ) || null
  );
}

/**
 * Count active products grouped by product_type
 */
export async function getCategoryCounts(): Promise<Record<string, number>> {
  if (usesSupabaseProductCatalog()) {
    try {
      const { data, error } = await (supabaseAdmin || supabase)
        .from("products")
        .select("product_type")
        .eq("status", "active");

      if (!error && Array.isArray(data)) {
        const counts: Record<string, number> = {};
        for (const row of data) {
          const type = row.product_type || "Uncategorized";
          counts[type] = (counts[type] || 0) + 1;
        }
        return counts;
      }
    } catch (e) {
      console.warn("Error getting category counts:", e);
    }
  }

  const counts: Record<string, number> = {};
  for (const product of await getBombShelterProducts(true)) {
    counts[product.category] = (counts[product.category] || 0) + 1;
  }
  return counts;
}

/**
 * Save or update a product (Admin use)
 */
export async function saveBombShelterProduct(
  product: ExtendedProductModel
): Promise<ExtendedProductModel> {
  const handle = (product.slug || product.id || `model-${Date.now()}`).trim();
  const lookupKey = (product.id || handle).trim();
  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(lookupKey);

  // Merge extended attributes into specs array so they persist in Supabase `specs` JSONB column
  const specMap = new Map<string, string>();
  for (const s of product.specsList || []) {
    if (s.label && s.value) specMap.set(s.label, s.value);
  }
  if (product.frameType) specMap.set("Structural Shell", product.frameType);
  if (product.blastRating) specMap.set("Blast Overpressure", product.blastRating);
  if (product.windRating) specMap.set("Wind Load Tolerance", product.windRating);
  if (product.snowLoad) specMap.set("Snow Load", product.snowLoad);
  if (product.warranty) specMap.set("Warranty", product.warranty);
  if (product.filtrationSystem) specMap.set("Filtration System", product.filtrationSystem);
  if (product.occupancyCapacity) specMap.set("Occupancy Capacity", product.occupancyCapacity);
  if (product.powerSystem) specMap.set("Power System", product.powerSystem);
  if (product.architecturalStyle) specMap.set("Architectural Style", product.architecturalStyle);
  if (product.roofPitch) specMap.set("Roof Pitch", product.roofPitch);
  if (product.series) specMap.set("Series", product.series);
  if (product.floorPlanImage) specMap.set("Floor Plan Image", product.floorPlanImage);
  if (product.canonicalUrl) specMap.set("Canonical URL", product.canonicalUrl);
  if (product.imageAltText) specMap.set("Image Alt Text", product.imageAltText);
  if (product.displayOrder !== undefined && product.displayOrder !== null) {
    specMap.set("Display Order", String(product.displayOrder));
  }

  const mergedSpecs = Array.from(specMap.entries()).map(([label, value]) => ({
    label,
    value,
  }));

  if (usesSupabaseProductCatalog()) {
    let findQuery = supabaseAdmin.from("products").select("id");
    if (isUuid) {
      findQuery = findQuery.or(`handle.eq.${filterSafe(lookupKey)},id.eq.${filterSafe(lookupKey)}`);
    } else {
      findQuery = findQuery.eq("handle", lookupKey);
    }
    const { data: existing, error: lookupError } = await findQuery.maybeSingle();
    if (lookupError) throw new Error(`Could not find product to update: ${lookupError.message}`);

    const price = Number(product.startingPrice ?? product.rawPrice ?? 0);
    const productPayload = {
      title: product.name || product.title || "Untitled Shelter",
      handle,
      description_html: product.description || "",
      vendor: BOMBSHELTER_VENDOR,
      product_type: product.category || "Bomb Shelters",
      status: product.isPublished === false ? "draft" : "active",
      starting_price: Number.isFinite(price) ? price : 0,
      sqft: product.sqft ?? null,
      bedrooms: product.bedrooms ?? null,
      bathrooms: product.bathrooms ?? null,
      stories: product.stories ?? null,
      dimensions: product.dimensions ?? null,
      primary_image_url:
        product.primaryImage || product.primaryImageUrl || product.imageUrl || null,
      features: product.features || [],
      tags: [
        ...(product.tags || []).filter((tag) => !tag.startsWith("tagline:")),
        ...(product.tagline?.trim() ? [`tagline:${product.tagline.trim()}`] : []),
      ],
      specs: mergedSpecs,
      seo_title: product.seoTitle ?? null,
      seo_description: product.metaDescription ?? product.seoDescription ?? null,
      is_featured: Boolean(product.isFeatured),
      updated_at: new Date().toISOString(),
    };

    let productId = existing?.id;
    if (productId) {
      const { error } = await supabaseAdmin
        .from("products")
        .update(productPayload)
        .eq("id", productId);
      if (error) throw new Error(`Could not save product details: ${error.message}`);
    } else {
      const { data, error } = await supabaseAdmin
        .from("products")
        .insert(productPayload)
        .select("id")
        .single();
      if (error) throw new Error(`Could not create product: ${error.message}`);
      productId = data.id;
    }

    if (Array.isArray(product.gallery) || product.primaryImage || product.floorPlanImage) {
      const gallery = Array.from(
        new Set(
          [
            product.primaryImage || product.primaryImageUrl || product.imageUrl,
            ...(product.gallery || []),
            product.floorPlanImage || undefined,
          ].filter((url): url is string => Boolean(url))
        )
      );
      const { error: deleteError } = await supabaseAdmin
        .from("product_media")
        .delete()
        .eq("product_id", productId);
      if (deleteError) throw new Error(`Could not replace product gallery: ${deleteError.message}`);
      const mediaRows: any[] = gallery.map((url, position) => ({
        product_id: productId,
        source_url: url,
        alt_text: product.imageAltText || product.name,
        media_type: "image",
        position,
      }));
      if (product.videoUrl) {
        mediaRows.push({
          product_id: productId,
          source_url: product.videoUrl,
          alt_text: `${product.name} walkthrough`,
          media_type: "video",
          position: gallery.length,
        });
      }
      if (mediaRows.length) {
        const { error } = await supabaseAdmin.from("product_media").insert(mediaRows);
        if (error) throw new Error(`Could not save product gallery: ${error.message}`);
      }
    }

    if (Array.isArray(product.variants)) {
      const { error: deleteError } = await supabaseAdmin
        .from("product_variants")
        .delete()
        .eq("product_id", productId);
      if (deleteError)
        throw new Error(`Could not replace product packages: ${deleteError.message}`);
      if (product.variants.length) {
        const { error } = await supabaseAdmin.from("product_variants").insert(
          product.variants.map((variant, position) => ({
            product_id: productId,
            title: variant.title,
            price: position === 0 ? price : Number(variant.price) || 0,
            compare_at_price: variant.compareAtPrice ?? null,
            sku: variant.sku ?? null,
            position,
          }))
        );
        if (error) throw new Error(`Could not save product packages: ${error.message}`);
      }
    }

    if (Array.isArray(product.collectionIds)) {
      const { error: deleteError } = await supabaseAdmin
        .from("product_collections")
        .delete()
        .eq("product_id", productId);
      if (deleteError)
        throw new Error(`Could not update product collections: ${deleteError.message}`);
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const validCollectionIds = Array.from(
        new Set<string>(
          product.collectionIds.filter((cid) => Boolean(cid) && uuidRegex.test(String(cid)))
        )
      );
      if (validCollectionIds.length) {
        const { error } = await supabaseAdmin.from("product_collections").insert(
          validCollectionIds.map((collectionId: string) => ({
            product_id: productId,
            collection_id: collectionId,
          }))
        );
        if (error) throw new Error(`Could not save product collections: ${error.message}`);
      }
    }
  }

  const localProduct = {
    ...product,
    id: handle,
    slug: handle,
    specsList: mergedSpecs,
  } as ExtendedProductModel;
  const localList = readLocalProducts();
  const idx = localList.findIndex((p) => p.id === product.id || p.id === handle);
  if (idx !== -1) localList[idx] = localProduct;
  else localList.unshift(localProduct);
  writeLocalProducts(localList);

  return localProduct;
}

/**
 * Delete a product (Admin use)
 */
export async function deleteBombShelterProduct(id: string): Promise<boolean> {
  if (usesSupabaseProductCatalog()) {
    const clean = id.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);
    try {
      if (isUuid) {
        const { error: linkErr } = await supabaseAdmin
          .from("product_collections")
          .delete()
          .eq("product_id", clean);
        if (linkErr) console.warn("Supabase product_collections cleanup warning:", linkErr.message);
      } else {
        const { data: found } = await supabaseAdmin
          .from("products")
          .select("id")
          .eq("handle", clean)
          .maybeSingle();
        if (found?.id) {
          const { error: linkErr } = await supabaseAdmin
            .from("product_collections")
            .delete()
            .eq("product_id", found.id);
          if (linkErr) console.warn("Supabase product_collections cleanup warning:", linkErr.message);
        }
      }
    } catch (err: any) {
      console.warn("Could not clean product_collections:", err?.message);
    }

    try {
      if (isUuid) {
        const { error: idErr } = await supabaseAdmin.from("products").delete().eq("id", clean);
        if (idErr) console.warn("Supabase product delete by ID warning:", idErr.message);
      }
      const { error: handleErr } = await supabaseAdmin.from("products").delete().eq("handle", clean);
      if (handleErr) console.warn("Supabase product delete by handle warning:", handleErr.message);
    } catch (err: any) {
      console.warn("Could not delete product from Supabase table:", err?.message);
    }
  }

  const localList = readLocalProducts();
  const filtered = localList.filter((p) => p.id !== id && (p as any).slug !== id && (p as any).handle !== id);
  writeLocalProducts(filtered);
  return true;
}
