import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterReviews,
  saveBombShelterReview,
  deleteBombShelterReview,
  BombShelterReview,
} from "@/lib/reviewsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const reviews = await getBombShelterReviews(false, true);
    return NextResponse.json({ success: true, data: reviews });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch reviews." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const rawStatus = String(body.status || "PUBLISHED").toUpperCase();
    const normalizedStatus = rawStatus === "APPROVED" ? "PUBLISHED" : rawStatus;
    const newReview: BombShelterReview = {
      id: body.id || randomUUID(),
      customer_name: body.customerName || body.customer_name || "Anonymous",
      location: body.location || "",
      rating: Number(body.rating) || 5,
      review_text: body.reviewText || body.review_text || body.comment || "",
      project_title: body.projectTitle || body.project_title || body.model_purchased || "",
      image_url: body.imageUrl || body.image_url || "/images/hillside-bunker.png",
      status: normalizedStatus as any,
      is_featured: Boolean(body.isFeatured ?? body.is_featured ?? true),
      display_order: Number(body.displayOrder ?? body.display_order ?? 1),
      created_at: new Date().toISOString(),
    };

    const saved = await saveBombShelterReview(newReview);
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to create review." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Review ID required." }, { status: 400 });
    }
    await deleteBombShelterReview(id);
    return NextResponse.json({ success: true, message: "Review deleted." });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to delete review." },
      { status: 500 }
    );
  }
}

