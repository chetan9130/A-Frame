import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const createClient = (request: NextRequest) => {
  // Create an unmodified response
  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    },
  );

  return supabaseResponse;
};

type RedirectRule = { to: string; status: number };
const REDIRECT_CACHE_TTL_MS = 60_000;
let redirectCache: { at: number; rules: Map<string, RedirectRule> } | null = null;

function shouldCheckRedirects(request: NextRequest, pathname: string) {
  if (pathname.startsWith("/api") || pathname.startsWith("/_next") || pathname.startsWith("/admin")) return false;
  if (/\.[a-z0-9]{2,5}$/i.test(pathname)) return false; // static assets
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  const h = request.headers;
  if (h.get("next-router-prefetch") || h.get("purpose") === "prefetch" || h.get("x-middleware-prefetch")) return false;
  return true;
}

// The admin route stores the active flag in `source` ("inactive" = disabled); only columns it writes are selected.
async function getRedirectRules(supabase: { from: (t: string) => any }): Promise<Map<string, RedirectRule>> {
  const now = Date.now();
  if (redirectCache && now - redirectCache.at < REDIRECT_CACHE_TTL_MS) return redirectCache.rules;
  const rules = new Map<string, RedirectRule>();
  try {
    const { data, error } = await supabase.from("redirects").select("from_path, to_path, http_status, source");
    if (error) throw error;
    for (const row of (data as any[]) || []) {
      if (!row?.from_path || !row?.to_path || row.source === "inactive") continue;
      rules.set(String(row.from_path), { to: String(row.to_path), status: Number(row.http_status) || 301 });
    }
  } catch {
    // Keep the previous list (if any) on failure and retry after the TTL.
    if (redirectCache) {
      redirectCache = { at: now, rules: redirectCache.rules };
      return redirectCache.rules;
    }
  }
  redirectCache = { at: now, rules };
  return rules;
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Built-in fast redirect for legacy paths
  if (pathname === "/storm-shelters") {
    return NextResponse.redirect(new URL("/collections/tornado-storm-shelters", request.url), 301);
  }

  let supabaseResponse = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  // No Supabase keys (e.g. frontend-only local dev): skip the session refresh instead of failing every request
  if (!supabaseUrl || !supabaseKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(
    supabaseUrl!,
    supabaseKey!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    },
  );

  // Check 301/302 redirects for public storefront routes (cached; skips api/assets/prefetch)
  if (shouldCheckRedirects(request, pathname)) {
    try {
      const rules = await getRedirectRules(supabase);
      const redirectRule = rules.get(pathname);
      if (redirectRule) {
        const targetUrl = /^https?:\/\//i.test(redirectRule.to)
          ? redirectRule.to
          : new URL(redirectRule.to, request.url);
        return NextResponse.redirect(targetUrl, redirectRule.status === 302 ? 302 : 301);
      }
    } catch {}
  }

  // Refreshing the auth token so sessions stay valid
  try {
    await supabase.auth.getUser();
  } catch (error) {
    console.error("Supabase middleware getUser error:", error);
  }

  return supabaseResponse;
}

