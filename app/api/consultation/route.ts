// Legacy alias for /api/bombshelter/consultation. Kept so existing clients keep working,
// but all logic lives in one place to avoid drift between the two handlers.
export const dynamic = "force-dynamic";
export { POST } from "@/app/api/bombshelter/consultation/route";
