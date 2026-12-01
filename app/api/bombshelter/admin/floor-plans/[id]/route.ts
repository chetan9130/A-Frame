import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { getBombShelterFloorPlans, saveBombShelterFloorPlan, deleteBombShelterFloorPlan, FloorPlanItem } from "@/lib/floorPlansStore";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const plans = await getBombShelterFloorPlans(false);
    const plan = plans.find((p) => p.id === params.id || p.slug === params.id || p.dbId === params.id);
    if (!plan) {
      return NextResponse.json({ success: false, message: "Floor plan not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: plan });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch floor plan." },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const plans = await getBombShelterFloorPlans(false);
    const existing = plans.find((p) => p.id === params.id || p.slug === params.id || p.dbId === params.id);

    const hasSalePrice = "salePrice" in body || "sale_price" in body;
    const rawSalePrice = body.salePrice ?? body.sale_price;

    const updated: FloorPlanItem = {
      id: body.slug ?? existing?.slug ?? params.id,
      dbId: existing?.dbId,
      title: body.title ?? existing?.title ?? body.name ?? existing?.name ?? "Floor Plan",
      slug: body.slug ?? existing?.slug ?? params.id,
      name: body.name ?? body.title ?? existing?.name ?? "Floor Plan",
      tagline: body.tagline ?? existing?.tagline ?? "",
      description: body.description ?? existing?.description ?? body.desc ?? existing?.desc ?? "",
      category: body.category ?? existing?.category ?? "Bomb Shelters",
      sqft: Number(body.sqft ?? body.squareFeet) || existing?.sqft || 400,
      squareFeet: Number(body.squareFeet ?? body.sqft) || existing?.sqft || 400,
      bedrooms: Number(body.bedrooms) || existing?.bedrooms || 1,
      bathrooms: Number(body.bathrooms) || existing?.bathrooms || 1,
      stories: Number(body.stories) || existing?.stories || 1,
      dimensions: body.dimensions ?? existing?.dimensions ?? "10' W x 40' L",
      occupancy: body.occupancy ?? existing?.occupancy ?? "4-8 People",
      rooms: body.rooms ?? existing?.rooms ?? "",
      imageUrl: body.imageUrl ?? body.previewImage ?? existing?.imageUrl ?? "/images/hillside-bunker.png",
      previewImage: body.previewImage ?? body.imageUrl ?? existing?.previewImage ?? existing?.imageUrl ?? "/images/hillside-bunker.png",
      gallery: Array.isArray(body.gallery) ? body.gallery : existing?.gallery ?? [],
      desc: body.desc ?? body.description ?? existing?.desc ?? "",
      price: body.price !== undefined ? Number(body.price) : existing?.price ?? 495,
      salePrice: hasSalePrice
        ? rawSalePrice !== null && rawSalePrice !== undefined && String(rawSalePrice) !== ""
          ? Number(rawSalePrice)
          : null
        : existing?.salePrice,
      filePath: body.filePath ?? existing?.filePath ?? null,
      blastRating: body.blastRating ?? existing?.blastRating ?? "50 PSI",
      fileFormat: body.fileFormat ?? existing?.fileFormat ?? "PDF + CAD",
      status: body.status ?? existing?.status ?? "PUBLISHED",
      isFeatured: body.isFeatured ?? existing?.isFeatured ?? false,
      seoTitle: body.seoTitle ?? existing?.seoTitle ?? "",
      metaDescription: body.metaDescription ?? existing?.metaDescription ?? "",
    };

    const saved = await saveBombShelterFloorPlan(updated, params.id);
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update floor plan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    await deleteBombShelterFloorPlan(params.id);
    return NextResponse.json({ success: true, message: "Floor plan deleted." });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to delete floor plan." },
      { status: 500 }
    );
  }
}

