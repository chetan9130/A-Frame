import { NextResponse } from "next/server";
import { getBombShelterSettings } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await getBombShelterSettings();
    const response = NextResponse.json({
      success: true,
      data: settings,
    });
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch brand settings." },
      { status: 500 }
    );
  }
}
