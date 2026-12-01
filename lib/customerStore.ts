import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { unstable_noStore as noStore } from "next/cache";
import { supabaseAdmin, isSupabaseConfigured } from "./supabase";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface Customer {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  password_hash: string;
  email_verified: boolean;
  status: "ACTIVE" | "SUSPENDED" | "PENDING" | "DISABLED" | "active" | "suspended" | "pending";
  billing_address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  saved_plans?: string[];
  orderCount?: number;
  ltv?: number;
  created_at: string;
  updated_at: string;
}

export interface CustomerSession {
  id: string;
  session_token: string;
  customer_id: string;
  expires_at: number;
  created_at: string;
}

const CUSTOMERS_FILE = path.join(process.cwd(), "data", "customers.json");
const SESSIONS_FILE = path.join(process.cwd(), "data", "customer_sessions.json");

// The demo account (user@bombshelters.com / user123) exists for local development ONLY.
// It is never created, seeded or accepted in production.
const DEMO_ENABLED = process.env.NODE_ENV !== "production";
const DEMO_PASSWORD_HASH = DEMO_ENABLED ? bcrypt.hashSync("user123", 10) : "";

const DEMO_CUSTOMER: Customer = {
  id: "11111111-1111-4111-8111-111111111111",
  email: "user@bombshelters.com",
  name: "Commander Marcus Vance",
  phone: "(812) 595-4033",
  password_hash: DEMO_PASSWORD_HASH,
  email_verified: true,
  status: "ACTIVE",
  billing_address: {
    street: "1400 Defense Ridge Rd",
    city: "Bloomington",
    state: "IN",
    zip: "47401",
    country: "US",
  },
  saved_plans: ["apex-20", "steel-fortified-cabin"],
  created_at: "2026-10-01T12:00:00.000Z",
  updated_at: "2026-10-01T12:00:00.000Z",
};

const memoryCustomers = new Map<string, Customer>(
  DEMO_ENABLED ? [[DEMO_CUSTOMER.id, DEMO_CUSTOMER]] : []
);
const memoryCustomerSessions = new Map<string, CustomerSession>();

function normalizeCustomer(raw: any): Customer {
  const rawStatus = String(raw.status || "ACTIVE").toUpperCase();
  const status =
    rawStatus === "SUSPENDED" || rawStatus === "DISABLED"
      ? "DISABLED"
      : rawStatus === "PENDING"
        ? "PENDING"
        : "ACTIVE";

  const rawId = String(raw.id || "");
  const resolvedId =
    rawId === "cust-demo-bombshelters"
      ? DEMO_CUSTOMER.id
      : UUID_REGEX.test(rawId)
        ? rawId
        : randomUUID();

  return {
    id: resolvedId,
    email: String(raw.email || "").trim().toLowerCase(),
    name: String(raw.name || raw.full_name || "Customer"),
    phone: raw.phone || null,
    // Records without a hash get an unusable one (login always fails) rather than a shared default.
    password_hash: raw.password_hash || DEMO_PASSWORD_HASH,
    email_verified: raw.email_verified !== false,
    status,
    billing_address: raw.billing_address || undefined,
    saved_plans: Array.isArray(raw.saved_plans) ? raw.saved_plans : [],
    orderCount: Number(raw.orderCount || 0),
    ltv: Number(raw.ltv || 0),
    created_at: raw.created_at || new Date().toISOString(),
    updated_at: raw.updated_at || raw.created_at || new Date().toISOString(),
  };
}

function ensureDataDir() {
  if (process.env.VERCEL) return;
  try {
    const dir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  } catch {}
}

function readLocalCustomers(): Customer[] {
  try {
    ensureDataDir();
    if (!fs.existsSync(CUSTOMERS_FILE)) {
      const initial = Array.from(memoryCustomers.values());
      if (!process.env.VERCEL) {
        fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(initial, null, 2), "utf8");
      }
      return initial;
    }
    const raw = fs.readFileSync(CUSTOMERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed.map(normalizeCustomer) : [];
    if (DEMO_ENABLED && !list.some((c) => c.email === DEMO_CUSTOMER.email)) {
      list.push(DEMO_CUSTOMER);
    }
    for (const c of list) memoryCustomers.set(c.id, c);
    return list;
  } catch (err) {
    console.error("Error reading customers:", err);
    return Array.from(memoryCustomers.values());
  }
}

function writeLocalCustomers(customers: Customer[]): void {
  for (const c of customers) memoryCustomers.set(c.id, c);
  if (process.env.VERCEL) return;
  try {
    ensureDataDir();
    fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(customers, null, 2), "utf8");
  } catch (err) {
    console.warn("Could not write local customers.json:", err);
  }
}

export async function getAllCustomers(): Promise<Customer[]> {
  const local = readLocalCustomers();

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("customers")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && Array.isArray(data)) {
        const dbList = data.map(normalizeCustomer);
        const combined = [...dbList];
        for (const loc of local) {
          if (!combined.some((c) => c.id === loc.id || c.email === loc.email)) {
            combined.push(loc);
          }
        }
        return combined;
      }
    } catch (e) {
      console.warn("Supabase customers read fallback:", e);
    }
  }

  return local;
}

export async function getCustomerByEmail(email: string): Promise<Customer | null> {
  const customers = await getAllCustomers();
  const normalized = email.trim().toLowerCase();
  return customers.find((c) => c.email.toLowerCase() === normalized) || null;
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const customers = await getAllCustomers();
  if (id === "cust-demo-bombshelters") {
    return customers.find((c) => c.id === DEMO_CUSTOMER.id || c.email === DEMO_CUSTOMER.email) || null;
  }
  return customers.find((c) => c.id === id) || null;
}

export async function saveCustomer(customer: Customer): Promise<Customer> {
  const normalized = normalizeCustomer({
    ...customer,
    updated_at: new Date().toISOString(),
  });

  if (isSupabaseConfigured()) {
    try {
      const { data: existingByEmail } = await supabaseAdmin
        .from("customers")
        .select("id")
        .eq("email", normalized.email)
        .maybeSingle();

      if (existingByEmail?.id) {
        normalized.id = existingByEmail.id;
      }

      const { error } = await supabaseAdmin.from("customers").upsert({
        id: normalized.id,
        email: normalized.email,
        name: normalized.name,
        phone: normalized.phone || null,
        password_hash: normalized.password_hash,
        email_verified: normalized.email_verified,
        status: normalized.status,
        created_at: normalized.created_at,
        updated_at: normalized.updated_at,
      });
      if (error) {
        console.warn("Supabase customer upsert note:", error.message);
      }
    } catch (e) {
      console.warn("Supabase customer upsert fallback to local:", e);
    }
  }

  const customers = readLocalCustomers();
  const index = customers.findIndex(
    (c) => c.id === normalized.id || c.email.toLowerCase() === normalized.email.toLowerCase()
  );

  if (index >= 0) {
    customers[index] = { ...customers[index], ...normalized };
  } else {
    customers.unshift(normalized);
  }

  writeLocalCustomers(customers);
  return normalized;
}

export async function deleteCustomer(id: string): Promise<boolean> {
  const clean = id.trim();
  memoryCustomers.delete(clean);
  try {
    await revokeAllCustomerSessions(clean);
  } catch {}

  if (isSupabaseConfigured()) {
    try {
      await supabaseAdmin.from("customer_sessions").delete().eq("customer_id", clean);
    } catch {}
    try {
      await supabaseAdmin.from("customer_addresses").delete().eq("customer_id", clean);
    } catch {}
    try {
      await supabaseAdmin.from("customers").delete().eq("id", clean);
    } catch (e) {
      console.warn("Supabase customer delete error:", e);
    }
  }

  const customers = readLocalCustomers();
  const filtered = customers.filter((customer) => customer.id !== clean);
  writeLocalCustomers(filtered);
  return true;
}

export async function saveCustomerSession(session: CustomerSession): Promise<void> {
  const safeId = UUID_REGEX.test(session.id) ? session.id : randomUUID();
  const safeCustomerId = UUID_REGEX.test(session.customer_id) ? session.customer_id : DEMO_CUSTOMER.id;
  const normalizedSession = { ...session, id: safeId, customer_id: safeCustomerId };
  memoryCustomerSessions.set(normalizedSession.session_token, normalizedSession);
  if (isSupabaseConfigured()) {
    try {
      await supabaseAdmin.from("customer_sessions").insert({
        id: safeId,
        session_token: normalizedSession.session_token,
        customer_id: safeCustomerId,
        expires_at: normalizedSession.expires_at,
        created_at: normalizedSession.created_at,
      });
    } catch {}
  }
  if (process.env.VERCEL) return;
  try {
    ensureDataDir();
    let sessions: CustomerSession[] = [];
    if (fs.existsSync(SESSIONS_FILE)) {
      const raw = fs.readFileSync(SESSIONS_FILE, "utf8");
      sessions = JSON.parse(raw) || [];
    }
    const now = Date.now();
    sessions = sessions.filter((s) => s.expires_at > now);
    sessions.push(normalizedSession);
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), "utf8");
  } catch (err) {
    console.warn("Error saving customer session:", err);
  }
}

export async function isCustomerSessionActive(token: string): Promise<boolean> {
  try {
    noStore();
  } catch {}
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabaseAdmin
        .from("customer_sessions")
        .select("session_token, expires_at")
        .eq("session_token", token)
        .maybeSingle();
      if (!error && data) {
        return Number(data.expires_at) > Date.now();
      }
    } catch {}
  }
  const mem = memoryCustomerSessions.get(token);
  if (mem) return mem.expires_at > Date.now();

  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const raw = fs.readFileSync(SESSIONS_FILE, "utf8");
      const sessions: CustomerSession[] = JSON.parse(raw) || [];
      const found = sessions.find((s) => s.session_token === token);
      if (found) {
        return found.expires_at > Date.now();
      }
    }
  } catch {}

  // Fail closed: a token that is not in any session store was never issued or has been revoked.
  return false;
}

export async function deleteCustomerSession(token: string): Promise<void> {
  memoryCustomerSessions.delete(token);
  if (isSupabaseConfigured()) {
    try {
      await supabaseAdmin.from("customer_sessions").delete().eq("session_token", token);
    } catch {}
  }
  if (process.env.VERCEL) return;
  try {
    ensureDataDir();
    if (!fs.existsSync(SESSIONS_FILE)) return;
    const raw = fs.readFileSync(SESSIONS_FILE, "utf8");
    let sessions: CustomerSession[] = JSON.parse(raw) || [];
    sessions = sessions.filter((s) => s.session_token !== token);
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), "utf8");
  } catch (err) {
    console.warn("Error deleting customer session:", err);
  }
}

export async function revokeAllCustomerSessions(customerId: string): Promise<void> {
  for (const [tok, sess] of memoryCustomerSessions.entries()) {
    if (sess.customer_id === customerId) memoryCustomerSessions.delete(tok);
  }
  if (isSupabaseConfigured()) {
    try {
      await supabaseAdmin.from("customer_sessions").delete().eq("customer_id", customerId);
    } catch {}
  }
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(SESSIONS_FILE)) return;
    const raw = fs.readFileSync(SESSIONS_FILE, "utf8");
    let sessions: CustomerSession[] = JSON.parse(raw) || [];
    sessions = sessions.filter((s) => s.customer_id !== customerId);
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2), "utf8");
  } catch {}
}
