import { NextResponse } from "next/server";
import { getBombShelterSession } from "@/lib/auth";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getBombShelterSession();
  if (!user) {
    return NextResponse.json(
      { success: false, error: { message: "Not authenticated" } },
      { status: 401 }
    );
  }

  let twoFactorEnabled = false;
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id);
  if (isSupabaseConfigured() && isUuid) {
    try {
      const { data } = await supabaseAdmin
        .from("admin_users")
        .select("two_factor_enabled")
        .eq("id", user.id)
        .maybeSingle();
      if (data) twoFactorEnabled = Boolean(data.two_factor_enabled);
    } catch {}
  }

  return NextResponse.json({
    success: true,
    user: {
      ...user,
      twoFactorEnabled,
      two_factor_enabled: twoFactorEnabled,
    },
  });
}

