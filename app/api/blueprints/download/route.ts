import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim();
  if (!token) {
    return NextResponse.json(
      { success: false, error: { message: "Missing blueprint download token." } },
      { status: 400 }
    );
  }

  try {
    const client = supabaseAdmin;
    const { data: orders } = await client
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    const matchedOrder = (orders || []).find((ord: any) => {
      const accessList = Array.isArray(ord.attribution?.download_access)
        ? ord.attribution.download_access
        : [];
      return accessList.some((a: any) => a.download_token === token);
    });

    if (!matchedOrder) {
      return NextResponse.json(
        { success: false, error: { message: "Invalid or expired blueprint download token." } },
        { status: 404 }
      );
    }

    const accessList = matchedOrder.attribution.download_access as any[];
    const entryIndex = accessList.findIndex((a: any) => a.download_token === token);
    const entry = accessList[entryIndex];

    if (entry.expires_at && new Date(entry.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { success: false, error: { message: "Blueprint download link has expired." } },
        { status: 410 }
      );
    }

    if (
      typeof entry.max_downloads === "number" &&
      (entry.download_count || 0) >= entry.max_downloads
    ) {
      return NextResponse.json(
        { success: false, error: { message: "Maximum download limit reached for this token." } },
        { status: 429 }
      );
    }

    // Increment download count
    accessList[entryIndex] = {
      ...entry,
      download_count: (entry.download_count || 0) + 1,
      last_downloaded_at: new Date().toISOString(),
    };

    await client
      .from("orders")
      .update({
        attribution: {
          ...matchedOrder.attribution,
          download_access: accessList,
        },
        updated_at: new Date().toISOString(),
      })
      .eq("id", matchedOrder.id);

    return NextResponse.json({
      success: true,
      message: "Blueprint download token verified.",
      data: {
        order_number: matchedOrder.order_number,
        customer_name: matchedOrder.customer_name,
        items: matchedOrder.items || [],
        download_count: accessList[entryIndex].download_count,
        max_downloads: accessList[entryIndex].max_downloads,
        expires_at: accessList[entryIndex].expires_at,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err?.message || "Failed to process blueprint download." } },
      { status: 500 }
    );
  }
}
