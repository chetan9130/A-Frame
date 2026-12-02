import { ProductModel } from "@/data/products";

const SHELTER_PATTERN =
  /(bunker|bomb\s*shelter|bombshelter|fallout|storm\s*shelter|safe\s*room|blast\s*shelter)/i;

export function isBombShelterProduct(m: ProductModel): boolean {
  const hay = `${m.id || ""} ${m.category || ""} ${m.name || ""} ${m.specs || ""}`;
  return SHELTER_PATTERN.test(hay);
}

export function parseProductPrice(priceStr?: string): number {
  if (!priceStr) return 0;
  const num = Number(String(priceStr).replace(/[^0-9.]/g, ""));
  return Number.isFinite(num) ? num : 0;
}

export interface HomepageProductBuckets {
  allProducts: ProductModel[];
  residentialProducts: ProductModel[];
  affordableNow: ProductModel[]; // 10 products
  homesAvailableDefault: ProductModel[]; // 10 products (distinct from affordableNow)
  budgetKits: ProductModel[]; // 5 products
  sipHomes: ProductModel[]; // 5 products
  steelBarndos: ProductModel[]; // 5 products
  trendingHomes: ProductModel[]; // 10 products
  categoryCounts: Record<string, number>;
  budgetCounts: {
    under75: number;
    mid: number;
    upper: number;
    premium: number;
  };
}

function takeDistinct(
  pool: ProductModel[],
  predicate: (m: ProductModel) => boolean,
  used: Set<string>,
  limit: number
): ProductModel[] {
  const picked: ProductModel[] = [];
  for (const m of pool) {
    if (picked.length >= limit) break;
    if (used.has(m.id)) continue;
    if (predicate(m)) {
      picked.push(m);
      used.add(m.id);
    }
  }
  return picked;
}

export type HomepageProduct = ProductModel & { isFeatured?: boolean };

export function partitionHomepageProducts(products: HomepageProduct[]): HomepageProductBuckets {
  const allProducts = [...(products || [])];
  const residentialProducts = allProducts.filter((m) => !isBombShelterProduct(m));

  // Compute dynamic category counts matching the 13 Shop by Home Type categories
  const categoryCounts: Record<string, number> = {
    "budget-kits": 0,
    "modular-homes": 0,
    "prefab-homes": 0,
    barndominiums: 0,
    "sip-homes": 0,
    "steel-kits": 0,
    "tiny-homes": 0,
    "park-models": 0,
    cabins: 0,
    adus: 0,
    "a-frames": 0,
    commercial: 0,
    "bomb-shelters": 0,
  };

  for (const m of allProducts) {
    const cat = (m.category || "").toLowerCase();
    const hay = `${m.category || ""} ${m.name || ""}`.toLowerCase();

    if (isBombShelterProduct(m) || cat.includes("bomb shelter")) {
      categoryCounts["bomb-shelters"]++;
      continue;
    }
    if (cat === "house kits" || hay.includes("affordable house kit") || hay.includes("budget house kit")) {
      categoryCounts["budget-kits"]++;
    }
    if (cat === "modular homes") categoryCounts["modular-homes"]++;
    if (cat === "prefab homes") categoryCounts["prefab-homes"]++;
    if (cat === "barndominiums") categoryCounts.barndominiums++;
    if (/\bsip\b|panelized/.test(hay)) categoryCounts["sip-homes"]++;
    if (hay.includes("steel") || hay.includes("metal house kit") || cat === "barndominiums") {
      categoryCounts["steel-kits"]++;
    }
    if (cat === "tiny homes") categoryCounts["tiny-homes"]++;
    if (cat === "park models") categoryCounts["park-models"]++;
    if (cat === "cabins") categoryCounts.cabins++;
    if (cat.includes("adu") || cat.includes("granny")) categoryCounts.adus++;
    if (cat.includes("a-frame")) categoryCounts["a-frames"]++;
    if (cat.includes("commercial")) categoryCounts.commercial++;
  }

  // Dynamic budget tier counts across residential homes (no hardcoded fallbacks)
  const budgetCounts = { under75: 0, mid: 0, upper: 0, premium: 0 };
  for (const m of residentialProducts) {
    const p = parseProductPrice(m.price);
    if (p > 0 && p < 75000) budgetCounts.under75++;
    else if (p >= 75000 && p < 150000) budgetCounts.mid++;
    else if (p >= 150000 && p < 250000) budgetCounts.upper++;
    else if (p >= 250000) budgetCounts.premium++;
  }

  const used = new Set<string>();

  // 1. Amish Built Cabins Available Right Now (10 products): prioritize Affordable House Kits & under-$100k residential homes
  const affordablePool = [...residentialProducts].sort((a, b) => {
    const aAff = /affordable|budget|house kit/i.test(`${a.name} ${a.category}`) ? 1 : 0;
    const bAff = /affordable|budget|house kit/i.test(`${b.name} ${b.category}`) ? 1 : 0;
    if (aAff !== bAff) return bAff - aAff;
    const pa = parseProductPrice(a.price) || 999999;
    const pb = parseProductPrice(b.price) || 999999;
    return pa - pb;
  });

  const affordableNow = takeDistinct(
    affordablePool,
    (m) => {
      const p = parseProductPrice(m.price);
      return (
        /affordable|budget|house kit|tiny/i.test(`${m.name} ${m.category}`) ||
        (p > 0 && p <= 120000)
      );
    },
    used,
    10
  );

  // 2. Homes Available Right Now (10 products): Modular, Prefab, Cabins, Barndominiums (distinct from affordableNow)
  const featuredResidential = [...residentialProducts].sort(
    (a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured))
  );
  const homesAvailableDefault = takeDistinct(
    featuredResidential,
    (m) =>
      /modular|prefab|cabin|barndominium|a-frame|adu/i.test(`${m.category} ${m.name}`),
    used,
    10
  );
  if (homesAvailableDefault.length < 10) {
    homesAvailableDefault.push(
      ...takeDistinct(featuredResidential, () => true, used, 10 - homesAvailableDefault.length)
    );
  }

  // 3. Budget House Kits (5 products)
  const budgetKits = takeDistinct(
    affordablePool,
    (m) =>
      (m.category || "").toLowerCase() === "house kits" &&
      !/\bsip\b|panelized|steel barndo|barndominium/i.test(m.name),
    used,
    5
  );

  // 4. SIP Homes & Panelized Kits (5 products)
  const sipHomes = takeDistinct(
    residentialProducts,
    (m) => /\bsip\b|panelized/i.test(`${m.name} ${m.category}`),
    used,
    5
  );

  // 5. Steel House Kits & Barndominiums (5 products)
  const steelBarndos = takeDistinct(
    residentialProducts,
    (m) => /barndo|steel|metal house kit/i.test(`${m.name} ${m.category}`),
    used,
    5
  );

  // 6. Trending Homes (10 products): diverse residential models not already shown
  const trendingHomes = takeDistinct(
    featuredResidential,
    (m) => /cabin|modular|prefab|barndo|sip|house kit|tiny|a-frame/i.test(`${m.category} ${m.name}`),
    used,
    10
  );
  if (trendingHomes.length < 10) {
    trendingHomes.push(
      ...takeDistinct(featuredResidential, () => true, used, 10 - trendingHomes.length)
    );
  }

  return {
    allProducts,
    residentialProducts,
    affordableNow,
    homesAvailableDefault,
    budgetKits,
    sipHomes,
    steelBarndos,
    trendingHomes,
    categoryCounts,
    budgetCounts,
  };
}
