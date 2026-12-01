import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { supabaseAdmin, isSupabaseConfigured } from "./supabase";

export const BOMBSHELTER_SOURCE = "BombShelters.com";
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface BombShelterLead {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  location?: string | null;
  zip?: string | null;
  project_type?: string | null;
  budget?: string | null;
  enquiry_details?: string | null;
  source: string;
  status: "NEW" | "CONTACTED" | "QUALIFIED" | "QUOTE_SENT" | "FOLLOW_UP" | "WON" | "LOST";
  notes?: string | null;
  assigned_to?: string | null;
  assignedTo?: string | null;
  follow_up_date?: string | null;
  followUpDate?: string | null;
  lead_history?: Array<Record<string, any>>;
  leadHistory?: Array<Record<string, any>>;
  created_at: string;
  updated_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const LEADS_FILE = path.join(DATA_DIR, "custom_leads.json");
const CRM_META_PREFIX = "\n<!--CRM_META:";
const CRM_META_SUFFIX = "-->";

function unpackLeadRow(row: any): BombShelterLead {
  let rawNotes: string = row.notes || "";
  let meta: Record<string, any> = {};
  const metaIdx = rawNotes.indexOf(CRM_META_PREFIX);
  if (metaIdx !== -1 && rawNotes.endsWith(CRM_META_SUFFIX)) {
    const jsonStr = rawNotes.slice(metaIdx + CRM_META_PREFIX.length, -CRM_META_SUFFIX.length);
    rawNotes = rawNotes.slice(0, metaIdx);
    try {
      meta = JSON.parse(jsonStr) || {};
    } catch {}
  }

  // CRM meta is rewritten on every update, so when present it is the latest value
  // (the assigned_to column only holds UUIDs and may be stale/cleared).
  const hasMeta = (key: string) => Object.prototype.hasOwnProperty.call(meta, key);
  const assigned = hasMeta("assigned_to")
    ? meta.assigned_to ?? null
    : (row.assigned_to !== undefined ? row.assigned_to : row.assignedTo) ?? null;
  const followUp = hasMeta("follow_up_date")
    ? meta.follow_up_date ?? null
    : (row.follow_up_date !== undefined ? row.follow_up_date : row.followUpDate) ?? null;
  const history = hasMeta("lead_history") && Array.isArray(meta.lead_history)
    ? meta.lead_history
    : Array.isArray(row.lead_history)
      ? row.lead_history
      : Array.isArray(row.leadHistory)
        ? row.leadHistory
        : [];

  return {
    ...row,
    notes: rawNotes || null,
    assigned_to: assigned,
    assignedTo: assigned,
    follow_up_date: followUp,
    followUpDate: followUp,
    lead_history: history,
    leadHistory: history,
  };
}

function packNotesWithMeta(
  cleanNotes: string | null | undefined,
  meta: {
    assigned_to?: string | null;
    follow_up_date?: string | null;
    lead_history?: any[];
  }
): string | null {
  const base = (cleanNotes || "").replace(/\n<!--CRM_META:[\s\S]*?-->$/, "");
  const hasMeta =
    Boolean(meta.assigned_to) ||
    Boolean(meta.follow_up_date) ||
    (Array.isArray(meta.lead_history) && meta.lead_history.length > 0);
  if (!hasMeta) return base || null;
  return `${base}${CRM_META_PREFIX}${JSON.stringify({
    assigned_to: meta.assigned_to || null,
    follow_up_date: meta.follow_up_date || null,
    lead_history: meta.lead_history || [],
  })}${CRM_META_SUFFIX}`;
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

export function readLocalLeads(): BombShelterLead[] {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(LEADS_FILE)) {
      if (!process.env.VERCEL) {
        fs.writeFileSync(LEADS_FILE, "[]", "utf-8");
      }
      return [];
    }
    const data = fs.readFileSync(LEADS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed.map(unpackLeadRow) : [];
  } catch (error) {
    console.error("Error reading BombShelter custom_leads.json:", error);
    return [];
  }
}

export function writeLocalLeads(leads: BombShelterLead[]): void {
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to BombShelter custom_leads.json:", error);
  }
}

/**
 * Fetch all leads strictly isolated to BombShelters.com
 */
export async function getBombShelterLeads(): Promise<BombShelterLead[]> {
  const localLeads = readLocalLeads().filter((l) => l.source === BOMBSHELTER_SOURCE);

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("leads")
        .select("*")
        .eq("source", BOMBSHELTER_SOURCE)
        .order("created_at", { ascending: false });

      if (!error && Array.isArray(data)) {
        const combined = data.map(unpackLeadRow);
        for (const local of localLeads) {
          if (
            !combined.some(
              (item) =>
                item.id === local.id ||
                (item.email === local.email && item.created_at === local.created_at)
            )
          ) {
            combined.push(local);
          }
        }
        return combined.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      }
    } catch (e) {
      console.warn("Supabase lead fetch error, using local fallback:", e);
    }
  }

  return localLeads;
}

/**
 * Create a new lead strictly stamped with source = 'BombShelters.com'
 */
export async function createBombShelterLead(
  leadInput: Partial<BombShelterLead> & { email: string; name: string }
): Promise<BombShelterLead> {
  const now = new Date().toISOString();
  const id = leadInput.id && UUID_REGEX.test(leadInput.id) ? leadInput.id : randomUUID();

  const assigned = leadInput.assigned_to ?? leadInput.assignedTo ?? null;
  const followUp = leadInput.follow_up_date ?? leadInput.followUpDate ?? null;
  const history = leadInput.lead_history ?? leadInput.leadHistory ?? [];

  const newLead: BombShelterLead = {
    id,
    name: leadInput.name.trim(),
    email: leadInput.email.toLowerCase().trim(),
    phone: leadInput.phone || null,
    location: leadInput.location || null,
    zip: leadInput.zip || null,
    project_type: leadInput.project_type || "Bomb Shelter Consultation",
    budget: leadInput.budget || null,
    enquiry_details: leadInput.enquiry_details || null,
    source: BOMBSHELTER_SOURCE,
    status: leadInput.status || "NEW",
    notes: leadInput.notes || null,
    assigned_to: assigned,
    assignedTo: assigned,
    follow_up_date: followUp,
    followUpDate: followUp,
    lead_history: history,
    leadHistory: history,
    created_at: leadInput.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    const packedNotes = packNotesWithMeta(newLead.notes, {
      assigned_to: assigned,
      follow_up_date: followUp,
      lead_history: history,
    });
    const isUuidAssigned = assigned && UUID_REGEX.test(assigned);
    const { error } = await supabaseAdmin.from("leads").insert({
      id: newLead.id,
      name: newLead.name,
      email: newLead.email,
      phone: newLead.phone,
      location: newLead.location,
      zip: newLead.zip,
      project_type: newLead.project_type,
      budget: newLead.budget,
      enquiry_details: newLead.enquiry_details,
      source: BOMBSHELTER_SOURCE,
      status: newLead.status,
      assigned_to: isUuidAssigned ? assigned : null,
      notes: packedNotes,
      created_at: newLead.created_at,
      updated_at: newLead.updated_at,
    });
    if (error) throw new Error(`Lead could not be saved to the website database: ${error.message}`);
  }

  const localLeads = readLocalLeads();
  localLeads.unshift(newLead);
  writeLocalLeads(localLeads);

  return newLead;
}

/**
 * Update a lead strictly verified to belong to BombShelters.com
 */
export async function updateBombShelterLead(
  id: string,
  updates: Partial<BombShelterLead>
): Promise<BombShelterLead | null> {
  const now = new Date().toISOString();
  const allLeads = await getBombShelterLeads();
  const current = allLeads.find((l) => l.id === id);
  const localLeads = readLocalLeads();
  const index = localLeads.findIndex((l) => l.id === id && l.source === BOMBSHELTER_SOURCE);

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
  const history =
    updates.lead_history !== undefined
      ? updates.lead_history
      : updates.leadHistory !== undefined
        ? updates.leadHistory
        : current?.lead_history ?? [];
  const cleanNotes = updates.notes !== undefined ? updates.notes : current?.notes ?? null;

  if (isSupabaseConfigured()) {
    const dbPayload: Record<string, any> = {
      source: BOMBSHELTER_SOURCE,
      updated_at: now,
      notes: packNotesWithMeta(cleanNotes, {
        assigned_to: assigned,
        follow_up_date: followUp,
        lead_history: history,
      }),
    };
    // Always write the column so a lead can be unassigned or reassigned to a non-UUID name
    // (the readable value lives in the CRM meta).
    dbPayload.assigned_to = assigned && UUID_REGEX.test(assigned) ? assigned : null;
    if (updates.status !== undefined) dbPayload.status = updates.status;
    if (updates.phone !== undefined) dbPayload.phone = updates.phone;
    if (updates.location !== undefined) dbPayload.location = updates.location;
    if (updates.zip !== undefined) dbPayload.zip = updates.zip;
    if (updates.project_type !== undefined) dbPayload.project_type = updates.project_type;
    if (updates.budget !== undefined) dbPayload.budget = updates.budget;
    if (updates.enquiry_details !== undefined) dbPayload.enquiry_details = updates.enquiry_details;

    const { data, error } = await supabaseAdmin
      .from("leads")
      .update(dbPayload)
      .eq("id", id)
      .eq("source", BOMBSHELTER_SOURCE)
      .select()
      .maybeSingle();

    if (error) throw new Error(`Lead could not be updated in the website database: ${error.message}`);
    if (!data) return null;
    const unpacked = unpackLeadRow(data);
    if (index !== -1) {
      localLeads[index] = unpacked;
      writeLocalLeads(localLeads);
    }
    return unpacked;
  }

  if (index === -1) return null;
  const merged = unpackLeadRow({
    ...localLeads[index],
    ...updates,
    notes: cleanNotes,
    assigned_to: assigned,
    assignedTo: assigned,
    follow_up_date: followUp,
    followUpDate: followUp,
    lead_history: history,
    leadHistory: history,
    source: BOMBSHELTER_SOURCE,
    updated_at: now,
  });
  localLeads[index] = merged;
  writeLocalLeads(localLeads);
  return merged;
}

/**
 * Delete a lead strictly verified to belong to BombShelters.com
 */
export async function deleteBombShelterLead(id: string): Promise<boolean> {
  const localLeads = readLocalLeads();
  const filtered = localLeads.filter((l) => !(l.id === id && l.source === BOMBSHELTER_SOURCE));

  if (isSupabaseConfigured()) {
    const { error } = await supabaseAdmin
      .from("leads")
      .delete()
      .eq("id", id)
      .eq("source", BOMBSHELTER_SOURCE);
    if (error) throw new Error(`Lead could not be deleted from the website database: ${error.message}`);
  }

  writeLocalLeads(filtered);
  return true;
}
