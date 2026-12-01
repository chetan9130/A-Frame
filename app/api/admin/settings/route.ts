import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterSettings,
  updateBombShelterSettings,
} from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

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
      { success: false, message: error?.message || "Failed to fetch settings." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const updated = await updateBombShelterSettings(body);

    try {
      revalidatePath("/", "layout");
      revalidatePath("/admin/settings");
      revalidatePath("/admin/settings/header");
      revalidatePath("/admin/settings/footer");
      revalidatePath("/admin/settings/navigation");
      revalidateTag("settings");
    } catch (e) {
      console.warn("Revalidation note:", e);
    }

    const response = NextResponse.json({
      success: true,
      data: updated,
      message: "Amish Built Cabins settings saved successfully and synced to main website.",
    });
    response.headers.set("Cache-Control", "no-store, max-age=0");
    return response;
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update settings." },
      { status: 500 }
    );
  }
}
