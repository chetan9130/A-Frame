import type { NextRequest } from "next/server";

/**
 * Best-effort client IP. Prefers headers set by the hosting platform's edge
 * (x-real-ip / x-vercel-forwarded-for) over the client-appendable x-forwarded-for.
 */
export function getClientIp(req: NextRequest | Request): string {
  const h = req.headers;
  const direct = h.get("x-real-ip") || h.get("x-vercel-forwarded-for") || h.get("cf-connecting-ip");
  if (direct) return direct.split(",")[0].trim().slice(0, 64) || "unknown";
  const xff = h.get("x-forwarded-for");
  if (xff) {
    // Use the right-most entry: it is the one appended by the closest trusted proxy.
    const parts = xff.split(",").map((p) => p.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1].slice(0, 64);
  }
  return "unknown";
}

/**
 * Returns `raw` only if it is a same-origin relative path; otherwise `fallback`.
 * Blocks absolute URLs, protocol-relative (//host), backslash tricks and javascript: URIs.
 */
export function safeRedirectPath(raw: string | null | undefined, fallback = "/"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const value = raw.trim();
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.includes("\\")) return fallback;
  if (/[\u0000-\u001f]/.test(value)) return fallback;
  return value;
}
