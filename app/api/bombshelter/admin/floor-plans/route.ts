import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { getBombShelterFloorPlans, saveBombShelterFloorPlan, FloorPlanItem } from "@/lib/floorPlansStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const plans = await getBombShelterFloorPlans(false);
    return NextResponse.json({ success: true, data: plans });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch floor plans." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const newPlan: FloorPlanItem = {
      id: body.slug || body.id || `fp-${Date.now()}`,
      title: body.title || body.name || "Untitled Subterranean Floor Plan",
      slug: body.slug || body.id || `fp-${Date.now()}`,
      name: body.name || body.title || "Untitled Subterranean Floor Plan",
      tagline: body.tagline || "",
      description: body.description || body.desc || "",
      category: body.category || "Bomb Shelters",
      sqft: Number(body.sqft || body.squareFeet) || 400,
      squareFeet: Number(body.squareFeet || body.sqft) || 400,
      bedrooms: Number(body.bedrooms) || 1,
      bathrooms: Number(body.bathrooms) || 1,
      stories: Number(body.stories) || 1,
      dimensions: body.dimensions || "10' W x 40' L",
      occupancy: body.occupancy || "4-8 People",
      rooms: body.rooms || "Bunkroom, Air filtration bay",
      imageUrl: body.imageUrl || body.previewImage || "/images/hillside-bunker.png",
      previewImage: body.previewImage || body.imageUrl || "/images/hillside-bunker.png",
      gallery: Array.isArray(body.gallery) ? body.gallery : [],
      desc: body.desc || body.description || "",
      price: body.price !== undefined ? Number(body.price) : 495,
      salePrice: body.salePrice !== undefined && body.salePrice !== null && body.salePrice !== "" ? Number(body.salePrice) : null,
      filePath: body.filePath || null,
      blastRating: body.blastRating || "Overpressure 3.5 Bar (50 PSI)",
      fileFormat: body.fileFormat || "PDF + CAD",
      status: body.status || "PUBLISHED",
      isFeatured: !!body.isFeatured,
      seoTitle: body.seoTitle || "",
      metaDescription: body.metaDescription || "",
    };

    const saved = await saveBombShelterFloorPlan(newPlan);
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to create floor plan." },
      { status: 500 }
    );
  }
}

