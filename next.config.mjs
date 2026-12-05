import { createRequire } from "node:module";
import { URL } from "node:url";

const shelterImageLogos = createRequire(import.meta.url)("./config/shelter-image-logos.json");

// Pin the Supabase image host to this project instead of allowing every *.supabase.co tenant.
function supabaseHost() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL || "").hostname || null;
  } catch {
    return null;
  }
}

const isDev = process.env.NODE_ENV !== "production";

const remotePatterns = [
  { protocol: "https", hostname: "*.supabase.co" },
  { protocol: "https", hostname: "tbaxtdecjznpqmccldnz.supabase.co" },
  ...(supabaseHost() ? [{ protocol: "https", hostname: supabaseHost() }] : []),
  { protocol: "https", hostname: "cdn.shopify.com" },
  { protocol: "https", hostname: "images.unsplash.com" },
  { protocol: "https", hostname: "plus.unsplash.com" },
  { protocol: "https", hostname: "i.ytimg.com" },
  { protocol: "https", hostname: "img.youtube.com" },
  { protocol: "https", hostname: "lh3.googleusercontent.com" },
  { protocol: "https", hostname: "res.cloudinary.com" },
  { protocol: "https", hostname: "images.pexels.com" },
  { protocol: "https", hostname: "placehold.co" },
  { protocol: "https", hostname: "picsum.photos" },
  { protocol: "https", hostname: "bombshelters.com" },
  { protocol: "https", hostname: "www.bombshelters.com" },
  ...(isDev ? [{ protocol: "http", hostname: "localhost" }] : []),
];

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  {
    // Script/style CSP needs per-request nonces with Next.js; these directives are safe without them.
    key: "Content-Security-Policy",
    value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  // A production build can run while the dev server is serving assets.
  distDir: isDev ? ".next-dev" : ".next",
  poweredByHeader: false,
  experimental: {
    instrumentationHook: true,
  },
  images: {
    remotePatterns,
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // Uploaded files are served same-origin: never let a browser sniff or run them.
        source: "/uploads/:path*",
        headers: [
          { key: "Content-Security-Policy", value: "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
  },
  async rewrites() {
    const aliases = [
      {
        source: "/api/admin/:path*",
        destination: "/api/bombshelter/admin/:path*",
      },
      {
        source: "/products/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/buildings",
        destination: "/models",
      },
      {
        source: "/buildings/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/modular-cabins/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/custom-homes/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/cabins/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/modular-homes/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/barndominiums/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/house-kits/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/sip-homes/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/steel-house-kits/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/tiny-homes/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/adus/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/a-frame-homes/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/prefab-homes/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/park-models/:slug",
        destination: "/models/:slug",
      },
      {
        source: "/commercial-modular-buildings/:slug",
        destination: "/models/:slug",
      },
    ];
    return {
      beforeFiles: Object.keys(shelterImageLogos).map((filename) => ({
        source: `/images/shelter-plans/${filename}`,
        destination: `/branded-shelter-images/${filename}`,
      })),
      afterFiles: aliases,
      fallback: [],
    };
  },
};

export default nextConfig;
