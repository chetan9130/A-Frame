import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterCollections,
  saveBombShelterCollection,
} from "@/lib/collectionsStore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const search = request.nextUrl.searchParams.get("search")?.toLowerCase().trim();
    let list = await getBombShelterCollections();
    if (search) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          c.slug.toLowerCase().includes(search) ||
          (c.tagline && c.tagline.toLowerCase().includes(search)) ||
          (c.description && c.description.toLowerCase().includes(search))
      );
    }
    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch collections." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const imageUrl =
      body.image || body.imageUrl || body.image_url || "/images/hillside-bunker.png";
    const isFeatured =
      body.isFeatured !== undefined ? Boolean(body.isFeatured) : body.badge === "FEATURED";

    const saved = await saveBombShelterCollection({
      slug: body.slug || body.handle || `col-${Date.now()}`,
      name: body.name || body.title || "Untitled Collection",
      badge: isFeatured ? "FEATURED" : body.badge || "CURATED SUITE",
      modelCount: body.modelCount || "0 Models",
      image: imageUrl,
      imageUrl,
      bannerImage: body.bannerImage || body.banner_image || "",
      tagline: body.tagline || "",
      description: body.description || body.tagline || "",
      status: body.status || "PUBLISHED",
      isFeatured,
      seoTitle: body.seoTitle || "",
      metaDescription: body.metaDescription || "",
    });
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to create collection." },
      { status: 500 }
    );
  }
}
