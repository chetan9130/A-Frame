import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getClientIp } from "./requestUtils";

/**
 * Lightweight per-client throttle for public write endpoints (leads, quotes, consultation).
 * In-memory sliding window: effective per server instance. On multi-instance/serverless
 * deployments put a platform-level limit (WAF / Vercel Firewall / Upstash) in front as well.
 */
const hits = new Map<string, number[]>();
let lastSweep = 0;

export function throttlePublicWrite(
  req: NextRequest | Request,
  bucket: string,
  limit = 8,
  windowMs = 10 * 60 * 1000
): NextResponse | null {
  const now = Date.now();
  const key = `${bucket}:${getClientIp(req)}`;

  if (now - lastSweep > 60_000) {
    lastSweep = now;
    hits.forEach((stamps, k) => {
      const fresh = stamps.filter((t) => now - t < windowMs);
      if (fresh.length === 0) hits.delete(k);
      else hits.set(k, fresh);
    });
  }

  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    const retryAfter = Math.max(1, Math.ceil((recent[0] + windowMs - now) / 1000));
    return NextResponse.json(
      { success: false, message: "Too many requests. Please try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }
  recent.push(now);
  hits.set(key, recent);
  return null;
}

/** Reject oversized request bodies before parsing (Content-Length based, best effort). */
export function bodyTooLarge(req: NextRequest | Request, maxBytes = 50_000): NextResponse | null {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > maxBytes) {
    return NextResponse.json(
      { success: false, message: "Request body too large." },
      { status: 413 }
    );
  }
  return null;
}
