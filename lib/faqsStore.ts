import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { unstable_noStore as noStore } from "next/cache";
import { isSupabaseConfigured, supabaseAdmin } from "./supabase";
import { FAQS } from "../data/faqs";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface BombShelterFaq {
  id: string;
  question: string;
  answer: string;
  category?: string;
  status?: "PUBLISHED" | "DRAFT";
  display_order?: number;
  created_at?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const FAQS_FILE = path.join(DATA_DIR, "custom_faqs.json");
let memoryFaqs: BombShelterFaq[] | null = null;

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

function inferCategory(question: string): string {
  const q = question.toLowerCase();
  if (q.includes("price") || q.includes("cost") || q.includes("financ")) return "Pricing & Financing";
  if (q.includes("permit") || q.includes("neighbor") || q.includes("privacy") || q.includes("discret")) return "Permits & Discretion";
  if (q.includes("air") || q.includes("filter") || q.includes("nbc") || q.includes("power")) return "Air & Life Support";
  if (q.includes("install") || q.includes("deep") || q.includes("excavat") || q.includes("water table") || q.includes("delivery")) return "Excavation & Installation";
  return "General & Blast Ratings";
}

function getInitialFaqs(): BombShelterFaq[] {
  return FAQS.map((f, idx) => ({
    id: `33333333-3333-4333-8333-${String(idx + 1).padStart(12, "0")}`,
    question: f.question,
    answer: f.answer,
    category: inferCategory(f.question),
    status: "PUBLISHED",
    display_order: idx + 1,
    created_at: new Date().toISOString(),
  }));
}

export function readLocalFaqs(): BombShelterFaq[] {
  if (memoryFaqs) return memoryFaqs;
  if (process.env.VERCEL) return getInitialFaqs();
  try {
    ensureDataDirectory();
    if (!fs.existsSync(FAQS_FILE)) {
      const initial = getInitialFaqs();
      fs.writeFileSync(FAQS_FILE, JSON.stringify(initial, null, 2), "utf-8");
      memoryFaqs = initial;
      return initial;
    }
    const data = fs.readFileSync(FAQS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    const result = Array.isArray(parsed) && parsed.length > 0 ? parsed : getInitialFaqs();
    memoryFaqs = result;
    return result;
  } catch (error) {
    console.error("Error reading custom_faqs.json:", error);
    return getInitialFaqs();
  }
}

export function writeLocalFaqs(faqs: BombShelterFaq[]): void {
  memoryFaqs = faqs;
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(FAQS_FILE, JSON.stringify(faqs, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to custom_faqs.json:", error);
  }
}

export async function getBombShelterFaqs(onlyPublished = false, includeDefaults = true): Promise<BombShelterFaq[]> {
  noStore();
  let faqs: BombShelterFaq[];
  if (isSupabaseConfigured()) {
    const { data, error } = await supabaseAdmin
      .from("faqs")
      .select("id, question, answer, category, status, display_order, created_at")
      .order("display_order", { ascending: true });

    if (error) {
      console.warn("Supabase FAQ fetch failed; using bundled defaults:", error.message);
      faqs = readLocalFaqs();
    } else {
      // An empty table is authoritative: otherwise the last FAQ could never be deleted.
      faqs = (data || []) as BombShelterFaq[];
    }
  } else {
    faqs = readLocalFaqs();
  }

  if (onlyPublished) {
    return faqs.filter((f) => f.status !== "DRAFT");
  }
  return faqs;
}

export async function saveBombShelterFaq(faq: BombShelterFaq): Promise<BombShelterFaq> {
  const safeId = UUID_REGEX.test(String(faq.id || "")) ? faq.id : randomUUID();
  const normalized: BombShelterFaq = { ...faq, id: safeId };

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("faqs")
        .upsert({
          id: normalized.id,
          question: normalized.question,
          answer: normalized.answer,
          category: normalized.category || "General",
          status: normalized.status || "PUBLISHED",
          display_order: normalized.display_order ?? 1,
          created_at: normalized.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select("id, question, answer, category, status, display_order, created_at")
        .single();
      if (!error && data) {
        const saved = data as BombShelterFaq;
        const faqs = [...readLocalFaqs()];
        const idx = faqs.findIndex((f) => f.id === faq.id || f.id === saved.id);
        if (idx !== -1) faqs[idx] = saved;
        else faqs.unshift(saved);
        writeLocalFaqs(faqs);
        return saved;
      }
    } catch (err) {
      console.warn("Supabase FAQ save fallback:", err);
    }
  }

  const faqs = [...readLocalFaqs()];
  const idx = faqs.findIndex((f) => f.id === faq.id || f.id === normalized.id);
  if (idx !== -1) {
    faqs[idx] = normalized;
  } else {
    faqs.unshift(normalized);
  }
  writeLocalFaqs(faqs);
  return normalized;
}

export async function deleteBombShelterFaq(id: string): Promise<boolean> {
  if (isSupabaseConfigured() && UUID_REGEX.test(id)) {
    try {
      const { error } = await supabaseAdmin.from("faqs").delete().eq("id", id);
      if (error) console.warn("Supabase FAQ delete warning:", error.message);
    } catch (err) {
      console.warn("Supabase FAQ delete fallback:", err);
    }
  }

  const faqs = readLocalFaqs();
  const filtered = faqs.filter((f) => f.id !== id);
  writeLocalFaqs(filtered);
  return true;
}
