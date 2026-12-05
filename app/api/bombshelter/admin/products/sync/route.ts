import { NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";
import { getBombShelterProducts, usesSupabaseProductCatalog } from "@/lib/productStore";

export const dynamic = "force-dynamic";

export async function POST() {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;
  if (!usesSupabaseProductCatalog()) {
    const products = await getBombShelterProducts(true);
    return NextResponse.json({
      success: true,
      data: { totalStorefrontModels: products.length, synchronizedAt: new Date().toISOString() },
    });
  }
  const { count, error } = await supabaseAdmin
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("status", "active");
  if (error) {
    return NextResponse.json({ success: false, error: { message: error.message } }, { status: 500 });
  }
  return NextResponse.json({
    success: true,
    data: { totalStorefrontModels: count || 0, synchronizedAt: new Date().toISOString() },
  });
}
