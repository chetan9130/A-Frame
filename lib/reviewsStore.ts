import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { unstable_noStore as noStore } from "next/cache";
import { isSupabaseConfigured, supabaseAdmin } from "./supabase";
import { TESTIMONIALS } from "../data/testimonials";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface BombShelterReview {
  id: string;
  customer_name: string;
  location?: string;
  rating: number;
  review_text: string;
  project_title?: string;
  image_url?: string;
  status: "PUBLISHED" | "PENDING" | "ARCHIVED";
  is_featured: boolean;
  display_order: number;
  created_at?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const REVIEWS_FILE = path.join(DATA_DIR, "custom_reviews.json");
let memoryReviews: BombShelterReview[] | null = null;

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

function getInitialReviews(): BombShelterReview[] {
  return TESTIMONIALS.map((t, idx) => ({
    id: `22222222-2222-4222-8222-${String(idx + 1).padStart(12, "0")}`,
    customer_name: t.name,
    location: t.location,
    rating: t.rating,
    review_text: t.quote,
    project_title: t.roleOrContext,
    image_url: t.avatarUrl,
    status: "PUBLISHED",
    is_featured: true,
    display_order: idx + 1,
    created_at: new Date().toISOString(),
  }));
}

export function readLocalReviews(): BombShelterReview[] {
  if (memoryReviews) return memoryReviews;
  if (process.env.VERCEL) return getInitialReviews();
  try {
    ensureDataDirectory();
    if (!fs.existsSync(REVIEWS_FILE)) {
      const initial = getInitialReviews();
      fs.writeFileSync(REVIEWS_FILE, JSON.stringify(initial, null, 2), "utf-8");
      memoryReviews = initial;
      return initial;
    }
    const data = fs.readFileSync(REVIEWS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    const result = Array.isArray(parsed) && parsed.length > 0 ? parsed : getInitialReviews();
    memoryReviews = result;
    return result;
  } catch (error) {
    console.error("Error reading custom_reviews.json:", error);
    return getInitialReviews();
  }
}

export function writeLocalReviews(reviews: BombShelterReview[]): void {
  memoryReviews = reviews;
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to custom_reviews.json:", error);
  }
}

export async function getBombShelterReviews(onlyPublished = false, includeDefaults = true): Promise<BombShelterReview[]> {
  noStore();
  let reviews: BombShelterReview[];
  if (isSupabaseConfigured()) {
    const { data, error } = await supabaseAdmin
      .from("reviews")
      .select("id, customer_name, location, rating, review_text, project_title, image_url, status, is_featured, display_order, created_at")
      .order("display_order", { ascending: true });

    if (error) {
      console.warn("Supabase review fetch failed; using bundled defaults:", error.message);
      reviews = readLocalReviews();
    } else {
      // An empty table is authoritative: otherwise the last review could never be deleted.
      reviews = (data || []) as BombShelterReview[];
    }
  } else {
    reviews = readLocalReviews();
  }

  if (onlyPublished) {
    return reviews.filter((r) => r.status === "PUBLISHED");
  }
  return reviews;
}

export async function saveBombShelterReview(review: BombShelterReview): Promise<BombShelterReview> {
  const safeId = UUID_REGEX.test(String(review.id || "")) ? review.id : randomUUID();
  const normalized: BombShelterReview = { ...review, id: safeId };

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("reviews")
        .upsert({
          id: normalized.id,
          customer_name: normalized.customer_name,
          location: normalized.location || null,
          rating: normalized.rating,
          review_text: normalized.review_text,
          project_title: normalized.project_title || null,
          image_url: normalized.image_url || null,
          status: normalized.status,
          is_featured: normalized.is_featured,
          display_order: normalized.display_order,
          created_at: normalized.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select("id, customer_name, location, rating, review_text, project_title, image_url, status, is_featured, display_order, created_at")
        .single();
      if (!error && data) {
        const saved = data as BombShelterReview;
        const reviews = [...readLocalReviews()];
        const idx = reviews.findIndex((r) => r.id === review.id || r.id === saved.id);
        if (idx !== -1) reviews[idx] = saved;
        else reviews.unshift(saved);
        writeLocalReviews(reviews);
        return saved;
      }
    } catch (err) {
      console.warn("Supabase review save fallback:", err);
    }
  }

  const reviews = [...readLocalReviews()];
  const idx = reviews.findIndex((r) => r.id === review.id || r.id === normalized.id);
  if (idx !== -1) {
    reviews[idx] = normalized;
  } else {
    reviews.unshift(normalized);
  }
  writeLocalReviews(reviews);
  return normalized;
}

export async function deleteBombShelterReview(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && UUID_REGEX.test(id)) {
    try {
      const { error } = await supabaseAdmin.from("reviews").delete().eq("id", id);
      if (error) console.warn("Supabase review delete warning:", error.message);
    } catch (err) {
      console.warn("Supabase review delete fallback:", err);
    }
  }

  const reviews = readLocalReviews();
  const filtered = reviews.filter((r) => r.id !== id);
  writeLocalReviews(filtered);
  return true;
}
