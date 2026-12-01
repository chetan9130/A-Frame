import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  "https://placeholder-project.supabase.co";

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  "placeholder-anon-key";

const rawServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const isPostgresUrl =
  rawServiceKey?.startsWith("postgresql://") || rawServiceKey?.startsWith("postgres://");

// Do not pass template/example values or keys from a different Supabase project
// to Supabase. A placeholder or mismatched service key makes even public reads fail
// with "Invalid API key" because the stores prefer the admin client whenever it exists.
function isMismatchedJwtRef(jwt: string | undefined, url: string): boolean {
  if (!jwt || !url) return false;
  try {
    const parts = jwt.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf8"));
    const urlHost = new URL(url).hostname; // e.g. qkudftjkvkbgegicsfup.supabase.co
    const urlRef = urlHost.split(".")[0];
    if (payload?.ref && urlRef && urlRef !== "placeholder-project" && payload.ref !== urlRef) {
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

const isPlaceholderServiceKey =
  !rawServiceKey ||
  isPostgresUrl ||
  /^(your[-_ ]|placeholder|change[-_ ]?me|replace[-_ ]?me|fghjk)/i.test(rawServiceKey) ||
  isMismatchedJwtRef(rawServiceKey, supabaseUrl);

const supabaseServiceRoleKey =
  !isPlaceholderServiceKey
    ? rawServiceKey
    : process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || supabaseAnonKey;

/**
 * Public Supabase Client (For browser and public server reads)
 */
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
  },
});

/**
 * Privileged Supabase Admin Client (For server-side API routes bypassing RLS)
 */
export const supabaseAdmin: SupabaseClient = createClient(
  supabaseUrl,
  supabaseServiceRoleKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

/**
 * Helper to check if Supabase is properly configured with live credentials
 */
export function isSupabaseConfigured(): boolean {
  return (
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.includes("placeholder-project")
  );
}

/** True only when server-side admin operations have a dedicated service key. */
export function isSupabaseServiceRoleConfigured(): boolean {
  return !isPlaceholderServiceKey;
}

/** Returns privileged admin client for server-side writes. */
export function getWriteClient(): SupabaseClient {
  return supabaseAdmin;
}


