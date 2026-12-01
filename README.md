# Amish Built Cabins Frontend Application

Production-quality, pixel-faithful Next.js 14+ frontend for **Amish Built Cabins**.

The customer-facing brand is Amish Built Cabins. Existing API namespaces, database identifiers, contact addresses, and integration source identifiers remain unchanged for compatibility.

## Architecture & ModularHome Backend Integration
- **Isolated Standalone App**: Runs independently on port `3001` without touching or modifying the ModularHome website codebase.
- **Backend API Integration**: Form submissions (such as the Free Consultation and Quote requests) are handled through `/api/consultation`, which forwards leads to the ModularHome backend API (`/api/leads`) with `source: "BombShelters.com"`.
- **Zero CORS Blockers**: Handled server-side through Next.js route handlers, ensuring complete reliability.

## Environment Configuration

Configuration variables are documented in `.env.example`.

| Variable | Scope | Description | Default |
| :--- | :--- | :--- | :--- |
| `MODULARHOME_API_URL` | Server-side (Preferred) | Base URL of the ModularHome backend API | `http://localhost:3000` |
| `NEXT_PUBLIC_MODULARHOME_API_URL` | Public / Fallback | Backward-compatible fallback API URL | `http://localhost:3000` |

To override for local development, copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

## Getting Started

### 1. Install Dependencies
```bash
cd amish-built-cabins
npm install
```

### 2. Start the Development Server
```bash
npm run dev
```
The application will start on [http://localhost:3001](http://localhost:3001).

### 3. Build for Production
```bash
npm run build
npm run start
```

## Production checklist

Set these in your host's environment (see `.env.example`). The app refuses to authenticate without the first three:

| Variable | Notes |
|---|---|
| `BOMBSHELTER_ADMIN_SESSION_SECRET` | required outside `next dev`; 32+ random chars |
| `BOMBSHELTER_CUSTOMER_SESSION_SECRET` | required in production; 32+ random chars; different from the admin secret |
| `BOMBSHELTER_ADMIN_EMAIL` / `BOMBSHELTER_ADMIN_PASSWORD` | root account; there is no default password |
| `SUPABASE_SERVICE_ROLE_KEY` | without it session revocation and admin role re-checks are skipped |
| `YOUTUBE_API_KEY` | only for Admin > Videos sync; restrict it to YouTube Data API v3 |

Also:
- The Supabase Storage bucket `media` must exist (admin uploads and customer plan uploads).
- Run behind HTTPS. Responses send HSTS, `nosniff`, frame protection and a baseline CSP.
- Rate limits are per server instance. For multi-instance or serverless deployments also enable a platform-level limit (WAF / Vercel Firewall).
- Customer orders and plan uploads create leads in the admin panel; no payment is taken and no email is sent.

Quality gates: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (or `npm run verify` for all four).
Scripts in `scripts/` read `DATABASE_URL` from the environment.
