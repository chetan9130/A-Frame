/**
 * Amish Built Cabins — Central Catalog Category & Navbar Mapping Configuration
 * Single source of truth for taxonomy, routing, product_type matching, and SEO defaults.
 */

export interface KeyPoint {
  title: string;
  desc: string;
}

export interface CategoryConfig {
  id: string;
  label: string;
  href: string;
  productType: string;
  badge: string;
  headingTitle: string;
  headingHighlight: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  keyPoints: KeyPoint[];
  displayOrder: number;
  featuredInNav: boolean;
}

export const CATALOG_CATEGORIES: Record<string, CategoryConfig> = {
  "bomb-shelters": {
    id: "bomb-shelters",
    label: "Bomb Shelters",
    href: "/bomb-shelters",
    productType: "Bomb Shelters",
    badge: "MILITARY-GRADE NBC CERTIFIED",
    headingTitle: "HARDENED UNDERGROUND BOMB SHELTERS &",
    headingHighlight: "SURVIVAL BUNKERS",
    description:
      "Defcon-rated underground bomb shelters, nuclear fallout bunkers, and reinforced storm vaults engineered with heavy structural steel. Built to safeguard your family against blast waves, radiation, extreme weather, and civil collapse.",
    metaTitle: "Underground Bomb Shelters & Survival Bunkers | Amish Built Cabins",
    metaDescription:
      "Explore American-engineered underground bomb shelters, NBC fallout bunkers, and ballistic safe rooms. Direct from the manufacturer with nationwide installation.",
    keyPoints: [
      {
        title: "Military-Grade Blast Overpressure",
        desc: "FEMA P-361 and 10-25 PSI blast-certified cold-formed structural steel hulls.",
      },
      {
        title: "Positive Pressure NBC Life Support",
        desc: "Swiss Lunor positive pressure air filtration scrubbing nuclear, biological, and chemical hazards.",
      },
      {
        title: "Concealed Subterranean Egress",
        desc: "Counter-weighted subsurface escape hatches and hidden secondary egress crawlways.",
      },
      {
        title: "Off-Grid EMP-Protected Power",
        desc: "Pre-wired for EMP-shielded solar, lithium battery arrays, and deep water storage.",
      },
    ],
    displayOrder: 1,
    featuredInNav: true,
  },

  "modular-homes": {
    id: "modular-homes",
    label: "Modular Homes",
    href: "/modular-homes",
    productType: "Modular Homes",
    badge: "Find the space that fits your life",
    headingTitle: "Modular",
    headingHighlight: "Homes",
    description:
      "Explore modular homes with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Modular Homes | Amish Built Cabins",
    metaDescription:
      "Explore modular homes with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 2,
    featuredInNav: true,
  },

  "prefab-homes": {
    id: "prefab-homes",
    label: "Prefab Homes",
    href: "/prefab-homes",
    productType: "Prefab Homes",
    badge: "Find the space that fits your life",
    headingTitle: "Prefab",
    headingHighlight: "Homes",
    description:
      "Explore prefab homes with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Prefab Homes | Amish Built Cabins",
    metaDescription:
      "Explore prefab homes with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 2,
    featuredInNav: true,
  },

  "barndominiums": {
    id: "barndominiums",
    label: "Barndominiums",
    href: "/barndominiums",
    productType: "Barndominiums",
    badge: "Find the space that fits your life",
    headingTitle: "Explore",
    headingHighlight: "Barndominiums",
    description:
      "Explore barndominiums with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Barndominiums | Amish Built Cabins",
    metaDescription:
      "Explore barndominiums with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 3,
    featuredInNav: true,
  },

  "house-kits": {
    id: "house-kits",
    label: "Budget House Kits",
    href: "/house-kits",
    productType: "House Kits",
    badge: "Find the space that fits your life",
    headingTitle: "Build Your Own",
    headingHighlight: "Budget House Kit",
    description:
      "Explore budget-friendly house kits with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Budget House Kits | Amish Built Cabins",
    metaDescription:
      "Explore budget-friendly house kits with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 4,
    featuredInNav: true,
  },

  "sip-homes": {
    id: "sip-homes",
    label: "SIP Homes",
    href: "/sip-homes",
    productType: "SIP Homes",
    badge: "HIGH-R ENERGY EFFICIENCY",
    headingTitle: "High-R Structural",
    headingHighlight: "SIP Homes",
    description:
      "Explore Structural Insulated Panel (SIP) homes engineered for superior thermal performance, airtight comfort, fast assembly, and lower utility costs year-round.",
    metaTitle: "SIP Homes (High-R) | Amish Built Cabins",
    metaDescription:
      "Explore High-R Structural Insulated Panel (SIP) homes with exceptional insulation, energy efficiency, and factory-precision construction.",
    keyPoints: [
      { title: "Superior High-R Insulation", desc: "Continuous foam-core SIP panels reduce thermal bridging and cut heating and cooling bills." },
      { title: "Faster Dry-In & Build Time", desc: "Precision factory-cut wall and roof panels assemble rapidly on your foundation." },
      { title: "Four-Season Comfort", desc: "Airtight building envelopes built for extreme winter snow loads and summer heat." },
      { title: "Nationwide Delivery", desc: "Shipped directly to your property with full support from our Amish Built Cabins specialists." },
    ],
    displayOrder: 4.5,
    featuredInNav: true,
  },

  "steel-house-kits": {
    id: "steel-house-kits",
    label: "Steel House Kits",
    href: "/steel-house-kits",
    productType: "Steel House Kits",
    badge: "INSTALLED NATIONWIDE",
    headingTitle: "Engineered",
    headingHighlight: "Steel House Kits",
    description:
      "Explore cold-formed steel house kits with optional turnkey installation. Built for unmatched structural strength, fire resistance, and long-term durability.",
    metaTitle: "Steel House Kits (Installed) | Amish Built Cabins",
    metaDescription:
      "Explore precision-engineered steel house kits with nationwide delivery and installation options from Amish Built Cabins.",
    keyPoints: [
      { title: "Turnkey Installation Available", desc: "Coordinate factory-direct steel kit delivery with experienced installation crews." },
      { title: "Heavy-Gauge Steel Strength", desc: "Resistant to rot, termites, warping, and severe wind or snow loads." },
      { title: "Flexible Floor Plans", desc: "Open-span steel framing allows customizable interior walls and vaulted ceilings." },
      { title: "Transparent Pricing", desc: "Compare models and request an itemized kit-only or installed project quote." },
    ],
    displayOrder: 4.8,
    featuredInNav: true,
  },

  "tiny-homes": {
    id: "tiny-homes",
    label: "Tiny Homes",
    href: "/tiny-homes",
    productType: "Tiny Homes",
    badge: "Find the space that fits your life",
    headingTitle: "Small Spaces.",
    headingHighlight: "Big Possibilities.",
    description:
      "Explore tiny homes with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Tiny Homes | Amish Built Cabins",
    metaDescription:
      "Explore tiny homes with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 5,
    featuredInNav: true,
  },

  "park-models": {
    id: "park-models",
    label: "Park Models",
    href: "/park-models",
    productType: "Park Models",
    badge: "Find the space that fits your life",
    headingTitle: "Explore",
    headingHighlight: "Park Models",
    description:
      "Explore park models with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Park Models | Amish Built Cabins",
    metaDescription:
      "Explore park models with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 6,
    featuredInNav: true,
  },

  "cabins": {
    id: "cabins",
    label: "Cabins",
    href: "/cabins",
    productType: "Cabins",
    badge: "Find the space that fits your life",
    headingTitle: "Cabins &",
    headingHighlight: "Retreats",
    description:
      "Explore cabins with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Cabins | Amish Built Cabins",
    metaDescription:
      "Explore cabins with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 7,
    featuredInNav: true,
  },

  "adus": {
    id: "adus",
    label: "ADUs & Granny Pods",
    href: "/adus",
    productType: "ADUs & Granny Pods",
    badge: "Find the space that fits your life",
    headingTitle: "ADUs &",
    headingHighlight: "Guest Homes",
    description:
      "Explore adus & granny pods with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "ADUs & Granny Pods | Amish Built Cabins",
    metaDescription:
      "Explore adus & granny pods with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 8,
    featuredInNav: true,
  },

  "a-frame-homes": {
    id: "a-frame-homes",
    label: "A-Frames",
    href: "/a-frame-homes",
    productType: "A-Frames",
    badge: "Find the space that fits your life",
    headingTitle: "Distinctive",
    headingHighlight: "A-Frame Homes",
    description:
      "Explore a-frames with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "A-Frames | Amish Built Cabins",
    metaDescription:
      "Explore a-frames with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 9,
    featuredInNav: true,
  },

  "commercial-modular-buildings": {
    id: "commercial-modular-buildings",
    label: "Commercial",
    href: "/commercial-modular-buildings",
    productType: "Commercial Modular Buildings",
    badge: "Find the space that fits your life",
    headingTitle: "Commercial",
    headingHighlight: "Modular Buildings",
    description:
      "Explore commercial modular buildings with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    metaTitle: "Commercial Modular Buildings | Amish Built Cabins",
    metaDescription:
      "Explore commercial modular buildings with practical layouts and options for your project. Compare available models, review pricing, and talk with our team about the next steps.",
    keyPoints: [
      { title: "Explore Your Options", desc: "Browse available models, layouts, and living areas." },
      { title: "Compare Designs", desc: "Find a space that fits your needs and lifestyle." },
      { title: "Plan Your Budget", desc: "Review listed pricing and request a project estimate." },
      { title: "Get Personal Guidance", desc: "Discuss customization, site preparation, and delivery." },
    ],
    displayOrder: 10,
    featuredInNav: true,
  },
};

/**
 * Array of categories in navigation order
 */
export const CATEGORY_LIST = Object.values(CATALOG_CATEGORIES).sort(
  (a, b) => a.displayOrder - b.displayOrder
);

/**
 * Lookup helper: finds category by route slug or productType
 */
export function getCategoryBySlug(slug: string): CategoryConfig | undefined {
  const cleanSlug = slug.replace(/^\//, "");
  return CATALOG_CATEGORIES[cleanSlug];
}

export function getCategoryByProductType(productType: string): CategoryConfig | undefined {
  const clean = productType.trim().toLowerCase();
  if (clean.includes("bomb") || clean.includes("shelter") || clean.includes("bunker")) {
    return CATALOG_CATEGORIES["bomb-shelters"];
  }
  return CATEGORY_LIST.find(
    (c) => c.productType.toLowerCase() === clean
  );
}

/**
 * Items that are excluded from public housing categories
 */
export const EXCLUDED_PRODUCT_TYPES = ["Furniture & Accessories"];

