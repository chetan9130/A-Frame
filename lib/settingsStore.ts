import { brandedContent } from "@/config/brand";
import fs from "fs";
import path from "path";
import { unstable_noStore as noStore } from "next/cache";
import { supabaseAdmin, isSupabaseConfigured } from "./supabase";

export const BOMBSHELTER_SETTINGS_ID = "bombshelters";

export interface BombShelterSettings {
  id: string;
  company_name: string;
  companyName: string;
  phone: string;
  emergency_hotline: string;
  emergencyHotline?: string;
  email: string;
  address: string;
  logo_url: string;
  logoUrl: string;
  faviconUrl: string;
  favicon_url?: string;
  banner_message: string;
  announcementText: string;
  announcement_text?: string;
  banner_active: boolean;
  announcementEnabled: boolean;
  announcement_enabled?: boolean;
  banner_link: string;
  announcementLink: string;
  announcement_link?: string;
  social_links: Record<string, string>;
  socialLinks: Record<string, string>;
  header_navigation?: Array<Record<string, any>>;
  headerNavigation: Array<Record<string, any>>;
  navLinks: Array<Record<string, any>>;
  header_visibility?: Record<string, boolean>;
  headerVisibility: Record<string, boolean>;
  footer_columns?: Array<Record<string, any>>;
  footerColumns: Array<Record<string, any>>;
  footer_navigation?: Array<Record<string, any>>;
  footerLinks: Array<Record<string, any>>;
  copyright_text?: string;
  footerText: string;
  cta_label?: string;
  ctaLabel: string;
  cta_link?: string;
  ctaLink: string;
  default_seo_title?: string;
  defaultSeoTitle: string;
  default_seo_desc?: string;
  defaultMetaDescription: string;
  updated_at: string;
  [key: string]: any;
}

const now = () => new Date().toISOString();

export const DEFAULT_SETTINGS: BombShelterSettings = {
  id: BOMBSHELTER_SETTINGS_ID,
  company_name: "A Frames",
  companyName: "A Frames",
  phone: "812-595-4033",
  emergency_hotline: "812-595-4033",
  email: "amishbuiltbuildings@gmail.com",
  address: "Indiana Manufacturing Plant & Nationwide Delivery",
  logo_url: "/images/a-frame/logo.png",
  logoUrl: "/images/a-frame/logo.png",
  faviconUrl: "/favicon.png",
  banner_message: "Factory-Direct Affordable Modular Homes, Prefab Cabins & ADUs — Nationwide Delivery & Turnkey Support.",
  announcementText: "Factory-Direct Affordable Modular Homes, Prefab Cabins & ADUs — Nationwide Delivery & Turnkey Support.",
  banner_active: true,
  announcementEnabled: true,
  banner_link: "/quote",
  announcementLink: "/quote",
  social_links: {
    facebook: "",
    twitter: "",
    youtube: "",
    instagram: "",
    tiktok: "",
    linkedin: "",
    x: "",
  },
  socialLinks: {
    facebook: "",
    twitter: "",
    youtube: "",
    instagram: "",
    tiktok: "",
    linkedin: "",
    x: "",
  },
  headerNavigation: [],
  navLinks: [],
  headerVisibility: { showCta: true, showPhone: true, showSearch: true, showAnnouncement: true },
  footerColumns: [],
  footerLinks: [],
  footerText: "America's trusted direct manufacturer network for affordable modular homes, prefab cabins, ADUs, and custom floor plans delivered nationwide.",
  ctaLabel: "Get a Quote",
  ctaLink: "/quote",
  defaultSeoTitle: "A Frames | Modular Homes, Prefab Cabins & Custom Floor Plans",
  defaultMetaDescription: "Explore thoughtfully designed modular homes, prefab cabins, ADUs, and custom floor plans with transparent factory-direct pricing and nationwide delivery.",
  updated_at: now(),
};

const DATA_DIR = path.join(process.cwd(), "data");
const SETTINGS_FILE = path.join(DATA_DIR, "custom_settings.json");

function pick<T>(...values: Array<T | null | undefined>): T | undefined {
  return values.find((value) => value !== undefined && value !== null);
}

function normalizeSettings(row: Record<string, any>, fallback: BombShelterSettings = DEFAULT_SETTINGS): BombShelterSettings {
  const source = brandedContent(row);
  const companyName = pick(source.company_name, source.companyName, fallback.companyName)!;
  const configuredLogoUrl = pick(source.logo_url, source.logoUrl, fallback.logoUrl)!;
  // Replace logos saved by the previous ModularHome/BombShelter setup with the
  // current A Frames brand asset. Both header and footer consume this value.
  const logoUrl = [
    "/images/a-frame/wordmark.svg",
    "/images/affordable/amish-made-homes.webp",
    "/images/affordable/affordable-houses-logo.png",
    "/images/affordable/amish-built-cabins.webp",
    "/images/affordable/logo-transparent.webp",
    "/images/affordable/logo-transparent.png",
    "/images/affordable/logo.webp",
    "/images/affordable/logo.png",
    "/images/affordable/heritage-logo.webp",
    "/bomb_logo.png",
    "/newmodularlogo.png",
    "/logo.png",
    "/bombshelters-logo-header.png",
    "/bombshelters-logo.png",
  ].includes(configuredLogoUrl)
    ? DEFAULT_SETTINGS.logoUrl
    : configuredLogoUrl;
  const bannerMessage = pick(source.announcement_text, source.banner_message, source.announcementText, fallback.announcementText)!;
  const bannerActive = pick(source.announcement_enabled, source.banner_active, source.announcementEnabled, fallback.announcementEnabled)!;
  const bannerLink = pick(source.announcement_link, source.banner_link, source.announcementLink, fallback.announcementLink)!;
  const socialLinks = pick(source.social_links, source.socialLinks, fallback.socialLinks)!;
  const headerNavigation = pick(source.header_navigation, source.headerNavigation, source.navLinks, fallback.headerNavigation)!;
  const footerLinks = pick(source.footer_navigation, source.footerLinks, fallback.footerLinks)!;

  return {
    ...fallback,
    id: BOMBSHELTER_SETTINGS_ID,
    company_name: companyName,
    companyName,
    phone: pick(source.phone, fallback.phone)!,
    emergency_hotline: pick(source.emergency_hotline, source.emergencyHotline, fallback.emergency_hotline)!,
    emergencyHotline: pick(source.emergency_hotline, source.emergencyHotline, fallback.emergency_hotline)!,
    email: pick(row.email, fallback.email)!.replace(
      /^(?:(?:info|admin|defense)@(?:affordablehouses|amishbuiltcabins|amishmadehomes|aframes|bombshelters)\.com|modularhome\.admin@gmail\.com)$/i,
      "amishbuiltbuildings@gmail.com"
    ),
    address: pick(source.address, fallback.address)!,
    logo_url: logoUrl,
    logoUrl,
    faviconUrl: pick(source.favicon_url, source.faviconUrl, fallback.faviconUrl)!,
    favicon_url: pick(source.favicon_url, source.faviconUrl, fallback.faviconUrl)!,
    banner_message: bannerMessage,
    announcementText: bannerMessage,
    announcement_text: bannerMessage,
    banner_active: bannerActive,
    announcementEnabled: bannerActive,
    announcement_enabled: bannerActive,
    banner_link: bannerLink,
    announcementLink: bannerLink,
    announcement_link: bannerLink,
    social_links: socialLinks,
    socialLinks,
    header_navigation: headerNavigation,
    headerNavigation,
    navLinks: headerNavigation,
    header_visibility: pick(source.header_visibility, source.headerVisibility, fallback.headerVisibility)!,
    headerVisibility: pick(source.header_visibility, source.headerVisibility, fallback.headerVisibility)!,
    footer_columns: pick(source.footer_columns, source.footerColumns, fallback.footerColumns)!,
    footerColumns: pick(source.footer_columns, source.footerColumns, fallback.footerColumns)!,
    footer_navigation: footerLinks,
    footerLinks,
    copyright_text: pick(source.copyright_text, source.footer_text, source.footerText, fallback.footerText)!,
    footerText: pick(source.copyright_text, source.footer_text, source.footerText, fallback.footerText)!,
    cta_label: pick(source.cta_label, source.ctaLabel, fallback.ctaLabel)!,
    ctaLabel: pick(source.cta_label, source.ctaLabel, fallback.ctaLabel)!,
    cta_link: pick(source.cta_link, source.ctaLink, fallback.ctaLink)!,
    ctaLink: pick(source.cta_link, source.ctaLink, fallback.ctaLink)!,
    default_seo_title: pick(source.default_seo_title, source.defaultSeoTitle, fallback.defaultSeoTitle)!,
    defaultSeoTitle: pick(source.default_seo_title, source.defaultSeoTitle, fallback.defaultSeoTitle)!,
    default_seo_desc: pick(source.default_seo_desc, source.defaultMetaDescription, fallback.defaultMetaDescription)!,
    defaultMetaDescription: pick(source.default_seo_desc, source.defaultMetaDescription, fallback.defaultMetaDescription)!,
    updated_at: pick(source.updated_at, fallback.updated_at)!,
  };
}

function ensureDataDirectory() {
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  } catch (err) {
    console.error("Error creating BombShelters settings directory:", err);
  }
}

let memorySettings: BombShelterSettings | null = null;

export function readLocalSettings(): BombShelterSettings {
  if (memorySettings) return memorySettings;
  if (process.env.VERCEL) return DEFAULT_SETTINGS;
  try {
    ensureDataDirectory();
    if (!fs.existsSync(SETTINGS_FILE)) {
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(DEFAULT_SETTINGS, null, 2), "utf-8");
      memorySettings = DEFAULT_SETTINGS;
      return DEFAULT_SETTINGS;
    }
    const raw = fs.readFileSync(SETTINGS_FILE, "utf-8").replace(/^\uFEFF/, "");
    const normalized = normalizeSettings(JSON.parse(raw));
    memorySettings = normalized;
    return normalized;
  } catch (error) {
    console.error("Error reading BombShelters settings:", error);
    return DEFAULT_SETTINGS;
  }
}

export function writeLocalSettings(settings: BombShelterSettings): void {
  memorySettings = settings;
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing BombShelters settings locally:", error);
  }
}

export async function getBombShelterSettings(): Promise<BombShelterSettings> {
  try {
    noStore();
  } catch {}
  const localSettings = readLocalSettings();
  if (!isSupabaseConfigured()) return localSettings;

  try {
    let { data, error } = await supabaseAdmin
      .from("global_settings")
      .select("*")
      .eq("id", BOMBSHELTER_SETTINGS_ID)
      .maybeSingle();

    if (!data) {
      const fallbackRes = await supabaseAdmin
        .from("global_settings")
        .select("*")
        .eq("id", "primary")
        .maybeSingle();
      data = fallbackRes.data;
    }

    if (error && !data) throw error;
    return data ? normalizeSettings(data, localSettings) : localSettings;
  } catch (error) {
    console.warn("Supabase BombShelters settings read failed; using local fallback:", error);
    return localSettings;
  }
}

export async function updateBombShelterSettings(
  updates: Partial<BombShelterSettings> & Record<string, any>
): Promise<BombShelterSettings> {
  const current = await getBombShelterSettings();
  const nowIso = now();
  // The admin UI loads an object containing BOTH snake_case and camelCase keys and
  // edits only the camelCase ones, so the value that CHANGED vs. the stored
  // settings must win over its unchanged twin.
  const resolve = (currentValue: any, keys: string[]) => {
    const defined = keys.map((k) => updates[k]).filter((v) => v !== undefined && v !== null);
    const currentJson = JSON.stringify(currentValue);
    const changed = defined.find((v) => JSON.stringify(v) !== currentJson);
    if (changed !== undefined) return changed;
    return defined.length ? defined[0] : currentValue;
  };
  const groups: Array<[string[], any]> = [
    [["company_name", "companyName"], current.companyName],
    [["logo_url", "logoUrl"], current.logoUrl],
    [["favicon_url", "faviconUrl"], current.faviconUrl],
    [["banner_message", "announcement_text", "announcementText"], current.announcementText],
    [["banner_active", "announcement_enabled", "announcementEnabled"], current.announcementEnabled],
    [["banner_link", "announcement_link", "announcementLink"], current.announcementLink],
    [["social_links", "socialLinks"], current.socialLinks],
    [["header_navigation", "headerNavigation", "navLinks"], current.headerNavigation],
    [["header_visibility", "headerVisibility"], current.headerVisibility],
    [["footer_columns", "footerColumns"], current.footerColumns],
    [["footer_navigation", "footerLinks"], current.footerLinks],
    [["copyright_text", "footer_text", "footerText"], current.footerText],
    [["cta_label", "ctaLabel"], current.ctaLabel],
    [["cta_link", "ctaLink"], current.ctaLink],
    [["default_seo_title", "defaultSeoTitle"], current.defaultSeoTitle],
    [["default_seo_desc", "defaultMetaDescription"], current.defaultMetaDescription],
    [["emergency_hotline", "emergencyHotline"], current.emergency_hotline],
  ];
  const resolved: Record<string, any> = { ...current, ...updates };
  for (const [keys, currentValue] of groups) {
    const value = resolve(currentValue, keys);
    for (const k of keys) resolved[k] = value;
  }
  const merged = normalizeSettings(resolved, current);
  const updated: BombShelterSettings = { ...merged, updated_at: nowIso };

  if (isSupabaseConfigured()) {
    const payload = {
      company_name: updated.company_name,
      phone: updated.phone,
      email: updated.email,
      address: updated.address,
      logo_url: updated.logo_url,
      favicon_url: updated.faviconUrl,
      logo_alt: updated.company_name,
      announcement_text: updated.banner_message,
      announcement_enabled: updated.banner_active,
      announcement_link: updated.banner_link,
      social_links: updated.social_links,
      header_navigation: updated.headerNavigation,
      header_visibility: updated.headerVisibility,
      footer_columns: updated.footerColumns,
      footer_navigation: updated.footerLinks,
      copyright_text: updated.footerText,
      cta_label: updated.ctaLabel,
      cta_link: updated.ctaLink,
      default_seo_title: updated.defaultSeoTitle,
      default_seo_desc: updated.defaultMetaDescription,
      updated_at: nowIso,
    };

    // The live `global_settings` table may not have every column we write (schema drift). When
    // PostgREST reports an unknown column (PGRST204) drop just that column and retry, so one
    // missing column can never block the whole settings save.
    const writePayload: Record<string, any> = { ...payload, id: BOMBSHELTER_SETTINGS_ID };
    const droppedColumns: string[] = [];
    let data: any = null;
    let error: any = null;
    for (let attempt = 0; attempt < 12; attempt++) {
      const res = await supabaseAdmin
        .from("global_settings")
        .upsert(writePayload, { onConflict: "id" })
        .select("*")
        .single();
      data = res.data;
      error = res.error;
      if (!error && data) break;
      const missing =
        error?.code === "PGRST204"
          ? /Could not find the '([^']+)' column/.exec(String(error.message || ""))?.[1]
          : undefined;
      if (!missing || !(missing in writePayload) || missing === "id") break;
      droppedColumns.push(missing);
      delete writePayload[missing];
    }
    if (droppedColumns.length) {
      console.warn(
        `[settings] global_settings is missing column(s): ${droppedColumns.join(", ")}. ` +
          "Saved without them; add the column(s) in Supabase to persist those fields in the database."
      );
    }

    if (error || !data) {
      console.error("Supabase BombShelters settings write failed:", error);
      throw new Error("Settings could not be saved to the website database.");
    }

    // Simultaneously sync the "primary" row so any query or view querying "primary" is in exact sync
    try {
      const { id: _ignored, ...rest } = writePayload;
      await supabaseAdmin
        .from("global_settings")
        .upsert({ ...rest, id: "primary" }, { onConflict: "id" });
    } catch (e) {
      console.warn("Secondary primary sync notice:", e);
    }

    const saved = normalizeSettings(data, updated);
    writeLocalSettings(saved);
    return saved;
  }

  writeLocalSettings(updated);
  return updated;
}
