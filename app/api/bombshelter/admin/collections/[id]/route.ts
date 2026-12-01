import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterCollections,
  saveBombShelterCollection,
  deleteBombShelterCollection,
} from "@/lib/collectionsStore";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const list = await getBombShelterCollections();
    const item = list.find(
      (c) =>
        c.slug === params.id ||
        c.id === params.id ||
        c.handle === params.id
    );
    if (!item) {
      return NextResponse.json({ success: false, message: "Collection not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: item });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch collection." },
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
    const list = await getBombShelterCollections();
    const existing = list.find(
      (c) =>
        c.slug === params.id ||
        c.id === params.id ||
        c.handle === params.id
    );

    const imageUrl =
      body.image ?? body.imageUrl ?? body.image_url ?? existing?.imageUrl ?? "/images/hillside-bunker.png";
    const isFeatured =
      body.isFeatured !== undefined
        ? Boolean(body.isFeatured)
        : existing?.isFeatured ?? existing?.badge === "FEATURED";

    const saved = await saveBombShelterCollection(
      {
        id: existing?.id || params.id,
        slug: body.slug || existing?.slug || params.id,
        name: body.name ?? body.title ?? existing?.name ?? "Collection",
        badge: isFeatured ? "FEATURED" : body.badge ?? existing?.badge ?? "CURATED SUITE",
        modelCount: body.modelCount ?? existing?.modelCount ?? "0 Models",
        image: imageUrl,
        imageUrl,
        bannerImage: body.bannerImage ?? body.banner_image ?? existing?.bannerImage ?? "",
        tagline: body.tagline ?? existing?.tagline ?? "",
        description: body.description ?? existing?.description ?? "",
        status: body.status ?? existing?.status ?? "PUBLISHED",
        isFeatured,
        seoTitle: body.seoTitle ?? existing?.seoTitle ?? "",
        metaDescription: body.metaDescription ?? existing?.metaDescription ?? "",
        productIds: Array.isArray(body.productIds) ? body.productIds : existing?.productIds,
      },
      params.id
    );
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update collection." },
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
    await deleteBombShelterCollection(params.id);
    return NextResponse.json({ success: true, message: "Collection deleted." });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to delete collection." },
      { status: 500 }
    );
  }
}
