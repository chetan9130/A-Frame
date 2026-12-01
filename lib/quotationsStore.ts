import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { supabaseAdmin, isSupabaseConfigured } from "./supabase";

export const BOMBSHELTER_SOURCE = "BombShelters.com";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type QuotationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PENDING"
  | "REVIEWED"
  | "ESTIMATE_SENT"
  | "APPROVED"
  | "ACCEPTED"
  | "REJECTED"
  | "DECLINED";

export interface BombShelterQuotation {
  id: string;
  customer_id?: string | null;
  customer_name: string;
  customerName?: string;
  customer_email: string;
  customerEmail?: string;
  customer_phone?: string | null;
  customerPhone?: string | null;
  customer_zip?: string | null;
  customerZip?: string | null;
  model_name: string;
  modelName?: string;
  shelter_type?: string;
  modelType?: string;
  category?: string | null;
  sq_ft?: number | null;
  sqft?: number | null;
  approximateSqFt?: number | null;
  estimated_amount: number;
  estimatedAmount?: number;
  estimated_total?: number;
  total?: number;
  specifications?: Record<string, any> | null;
  timeline?: string | null;
  requirements?: string | null;
  source: string;
  status: QuotationStatus;
  notes?: string | null;
  internal_notes?: string | null;
  internalNotes?: string | null;
  assigned_to?: string | null;
  assignedTo?: string | null;
  follow_up_date?: string | null;
  followUpDate?: string | null;
  quote_history?: Array<{ id: string; text: string; author: string; created_at: string }>;
  quoteHistory?: Array<{ id: string; text: string; author: string; created_at: string }>;
  created_at: string;
  updated_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const QUOTES_FILE = path.join(DATA_DIR, "custom_quotations.json");
const QUOTE_META_PREFIX = "\n<!--QUOTE_META:";
const QUOTE_META_SUFFIX = "-->";

function unpackQuoteRow(row: any): BombShelterQuotation {
  let rawNotes: string = row.notes || "";
  let meta: Record<string, any> = {};
  const metaIdx = rawNotes.indexOf(QUOTE_META_PREFIX);
  if (metaIdx !== -1 && rawNotes.endsWith(QUOTE_META_SUFFIX)) {
    const jsonStr = rawNotes.slice(metaIdx + QUOTE_META_PREFIX.length, -QUOTE_META_SUFFIX.length);
    rawNotes = rawNotes.slice(0, metaIdx);
    try {
      meta = JSON.parse(jsonStr) || {};
    } catch {}
  }

  const sqFt =
    row.sq_ft ??
    row.sqft ??
    row.approximateSqFt ??
    meta.sq_ft ??
    meta.specifications?.sq_ft ??
    null;
  // Updates only rewrite meta.specifications (and options), so meta wins when present.
  const specs = meta.specifications ?? row.specifications ?? row.options ?? null;
  const category = row.category ?? meta.category ?? "Bomb Shelter";
  const amount = Number(row.estimated_amount ?? row.estimatedAmount ?? row.total_price ?? 0);
  const modelName = row.model_name || row.modelName || "Custom Defense Shelter";
  const assigned = row.assigned_to ?? row.assignedTo ?? meta.assigned_to ?? null;
  const followUp = row.follow_up_date ?? row.followUpDate ?? meta.follow_up_date ?? null;
  const internalNotes = row.internal_notes ?? row.internalNotes ?? meta.internal_notes ?? null;
  const history = Array.isArray(row.quote_history)
    ? row.quote_history
    : Array.isArray(row.quoteHistory)
      ? row.quoteHistory
      : Array.isArray(meta.quote_history)
        ? meta.quote_history
        : [];
  const zip = row.customer_zip ?? row.customerZip ?? meta.customer_zip ?? specs?.zip ?? null;
  const timeline = row.timeline ?? meta.timeline ?? specs?.timeline ?? null;

  return {
    ...row,
    id: row.id,
    customer_name: row.customer_name || row.customerName || "",
    customerName: row.customer_name || row.customerName || "",
    customer_email: row.customer_email || row.customerEmail || "",
    customerEmail: row.customer_email || row.customerEmail || "",
    customer_phone: row.customer_phone ?? row.customerPhone ?? null,
    customerPhone: row.customer_phone ?? row.customerPhone ?? null,
    customer_zip: zip,
    customerZip: zip,
    model_name: modelName,
    modelName,
    shelter_type: modelName,
    modelType: modelName,
    category,
    sq_ft: sqFt !== null ? Number(sqFt) : null,
    sqft: sqFt !== null ? Number(sqFt) : null,
    approximateSqFt: sqFt !== null ? Number(sqFt) : null,
    estimated_amount: amount,
    estimatedAmount: amount,
    estimated_total: amount,
    total: amount,
    specifications: specs,
    timeline,
    requirements: row.requirements || rawNotes || null,
    source: row.source || BOMBSHELTER_SOURCE,
    status: row.status || "SUBMITTED",
    notes: rawNotes || null,
    internal_notes: internalNotes,
    internalNotes,
    assigned_to: assigned,
    assignedTo: assigned,
    follow_up_date: followUp,
    followUpDate: followUp,
    quote_history: history,
    quoteHistory: history,
    created_at: row.created_at,
    updated_at: row.updated_at || row.created_at,
  };
}

function packQuoteNotesWithMeta(
  cleanNotes: string | null | undefined,
  meta: Record<string, any>
): string | null {
  const base = (cleanNotes || "").replace(/\n<!--QUOTE_META:[\s\S]*?-->$/, "");
  const cleanMeta = Object.fromEntries(
    Object.entries(meta).filter(([_, v]) => v !== undefined && v !== null && !(Array.isArray(v) && v.length === 0))
  );
  if (Object.keys(cleanMeta).length === 0) return base || null;
  return `${base}${QUOTE_META_PREFIX}${JSON.stringify(cleanMeta)}${QUOTE_META_SUFFIX}`;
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

export function readLocalQuotations(): BombShelterQuotation[] {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(QUOTES_FILE)) {
      if (!process.env.VERCEL) {
        fs.writeFileSync(QUOTES_FILE, "[]", "utf-8");
      }
      return [];
    }
    const data = fs.readFileSync(QUOTES_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed.map(unpackQuoteRow) : [];
  } catch (error) {
    console.error("Error reading BombShelter custom_quotations.json:", error);
    return [];
  }
}

export function writeLocalQuotations(quotes: BombShelterQuotation[]): void {
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(QUOTES_FILE, JSON.stringify(quotes, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to BombShelter custom_quotations.json:", error);
  }
}

export async function getBombShelterQuotations(): Promise<BombShelterQuotation[]> {
  const localQuotes = readLocalQuotations().filter((q) => q.source === BOMBSHELTER_SOURCE);

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("quotations")
        .select("*")
        .eq("source", BOMBSHELTER_SOURCE)
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        const combined = data.map(unpackQuoteRow);
        for (const local of localQuotes) {
          if (!combined.some((item) => item.id === local.id)) {
            combined.push(local);
          }
        }
        return combined.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
    } catch (e) {
      console.warn("Supabase quotations fetch error, falling back to local:", e);
    }
  }

  return localQuotes;
}

export async function createBombShelterQuotation(
  quoteInput: Partial<BombShelterQuotation> & {
    customer_name: string;
    customer_email: string;
    model_name: string;
    estimated_amount: number;
  }
): Promise<BombShelterQuotation> {
  const now = new Date().toISOString();
  const id = quoteInput.id && UUID_REGEX.test(quoteInput.id) ? quoteInput.id : randomUUID();

  const newQuote = unpackQuoteRow({
    id,
    customer_id: quoteInput.customer_id && UUID_REGEX.test(quoteInput.customer_id) ? quoteInput.customer_id : null,
    customer_name: quoteInput.customer_name.trim(),
    customer_email: quoteInput.customer_email.toLowerCase().trim(),
    customer_phone: quoteInput.customer_phone || null,
    customer_zip: quoteInput.customer_zip || quoteInput.specifications?.zip || null,
    model_name: quoteInput.model_name,
    category: quoteInput.category || "Bomb Shelter",
    sq_ft: quoteInput.sq_ft ?? quoteInput.sqft ?? null,
    estimated_amount: Number(quoteInput.estimated_amount || 0),
    specifications: quoteInput.specifications || null,
    timeline: quoteInput.timeline || quoteInput.specifications?.timeline || null,
    source: BOMBSHELTER_SOURCE,
    status: quoteInput.status || "SUBMITTED",
    notes: quoteInput.notes || null,
    created_at: quoteInput.created_at || now,
    updated_at: now,
  });

  if (isSupabaseConfigured()) {
    const packedNotes = packQuoteNotesWithMeta(newQuote.notes, {
      category: newQuote.category,
      sq_ft: newQuote.sq_ft,
      specifications: newQuote.specifications,
      customer_zip: newQuote.customer_zip,
      timeline: newQuote.timeline,
    });
    const { error } = await supabaseAdmin.from("quotations").insert({
      id: newQuote.id,
      customer_id: newQuote.customer_id || null,
      customer_name: newQuote.customer_name,
      customer_email: newQuote.customer_email,
      customer_phone: newQuote.customer_phone,
      customer_zip: newQuote.customer_zip,
      model_name: newQuote.model_name,
      sqft: newQuote.sq_ft,
      options: newQuote.specifications || {},
      estimated_amount: newQuote.estimated_amount,
      timeline: newQuote.timeline,
      requirements: newQuote.notes,
      source: BOMBSHELTER_SOURCE,
      status: newQuote.status,
      notes: packedNotes,
      created_at: newQuote.created_at,
      updated_at: newQuote.updated_at,
    });
    if (error) throw new Error(`Quote could not be saved to the website database: ${error.message}`);
  }

  const localQuotes = readLocalQuotations();
  localQuotes.unshift(newQuote);
  writeLocalQuotations(localQuotes);

  return newQuote;
}

export async function updateBombShelterQuotation(
  id: string,
  updates: Partial<BombShelterQuotation>
): Promise<BombShelterQuotation | null> {
  const now = new Date().toISOString();
  const allQuotes = await getBombShelterQuotations();
  const current = allQuotes.find((q) => q.id === id);
  const localQuotes = readLocalQuotations();
  const idx = localQuotes.findIndex((q) => q.id === id && q.source === BOMBSHELTER_SOURCE);

  const amount =
    updates.estimated_amount !== undefined
      ? Number(updates.estimated_amount)
      : updates.estimatedAmount !== undefined && updates.estimatedAmount !== null
        ? Number(updates.estimatedAmount)
        : current?.estimated_amount ?? 0;

  const sqFt =
    updates.sq_ft !== undefined
      ? updates.sq_ft
      : updates.sqft !== undefined
        ? updates.sqft
        : current?.sq_ft ?? null;

  const category = updates.category !== undefined ? updates.category : current?.category ?? "Bomb Shelter";
  const specs = updates.specifications !== undefined ? updates.specifications : current?.specifications ?? null;
  const assigned =
    updates.assigned_to !== undefined
      ? updates.assigned_to
      : updates.assignedTo !== undefined
        ? updates.assignedTo
        : current?.assigned_to ?? null;
  const followUp =
    updates.follow_up_date !== undefined
      ? updates.follow_up_date
      : updates.followUpDate !== undefined
        ? updates.followUpDate
        : current?.follow_up_date ?? null;
  const internalNotes =
    updates.internal_notes !== undefined
      ? updates.internal_notes
      : updates.internalNotes !== undefined
        ? updates.internalNotes
        : current?.internal_notes ?? null;
  const history =
    updates.quote_history !== undefined
      ? updates.quote_history
      : updates.quoteHistory !== undefined
        ? updates.quoteHistory
        : current?.quote_history ?? [];
  const cleanNotes = updates.notes !== undefined ? updates.notes : current?.notes ?? null;

  if (isSupabaseConfigured()) {
    const dbPayload: Record<string, any> = {
      source: BOMBSHELTER_SOURCE,
      updated_at: now,
      estimated_amount: amount,
      sqft: sqFt,
      options: specs || {},
      notes: packQuoteNotesWithMeta(cleanNotes, {
        category,
        sq_ft: sqFt,
        specifications: specs,
        customer_zip: current?.customer_zip,
        timeline: current?.timeline,
        assigned_to: assigned,
        follow_up_date: followUp,
        internal_notes: internalNotes,
        quote_history: history,
      }),
    };
    if (updates.status !== undefined) dbPayload.status = updates.status;

    const { data, error } = await supabaseAdmin
      .from("quotations")
      .update(dbPayload)
      .eq("id", id)
      .eq("source", BOMBSHELTER_SOURCE)
      .select()
      .maybeSingle();

    if (error) throw new Error(`Quote could not be updated in the website database: ${error.message}`);
    if (!data) return null;
    const unpacked = unpackQuoteRow(data);
    if (idx !== -1) {
      localQuotes[idx] = unpacked;
      writeLocalQuotations(localQuotes);
    }
    return unpacked;
  }

  if (idx === -1) return null;
  const merged = unpackQuoteRow({
    ...localQuotes[idx],
    ...updates,
    estimated_amount: amount,
    sq_ft: sqFt,
    category,
    specifications: specs,
    notes: cleanNotes,
    assigned_to: assigned,
    assignedTo: assigned,
    follow_up_date: followUp,
    followUpDate: followUp,
    internal_notes: internalNotes,
    internalNotes,
    quote_history: history,
    quoteHistory: history,
    source: BOMBSHELTER_SOURCE,
    updated_at: now,
  });
  localQuotes[idx] = merged;
  writeLocalQuotations(localQuotes);
  return merged;
}

export async function deleteBombShelterQuotation(id: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const { error } = await supabaseAdmin
      .from("quotations")
      .delete()
      .eq("id", id)
      .eq("source", BOMBSHELTER_SOURCE);
    if (error) throw new Error(`Quote could not be deleted from the website database: ${error.message}`);
  }

  const localQuotes = readLocalQuotations();
  writeLocalQuotations(localQuotes.filter((q) => !(q.id === id && q.source === BOMBSHELTER_SOURCE)));

  return true;
}
