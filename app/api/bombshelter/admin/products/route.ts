import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterProducts,
  saveBombShelterProduct,
} from "@/lib/productStore";

export const dynamic = "force-dynamic";

const productSchema = z
  .object({
    slug: z.string().min(1, "Identifier/slug is required"),
    name: z.string().min(1, "Name is required"),
    startingPrice: z.coerce.number().nonnegative().optional().default(0),
    category: z.string(),
    tagline: z.string().optional().default(""),
    description: z.string().optional().default(""),
    primaryImage: z.string().optional().default(""),
    gallery: z.array(z.string()).optional().default([]),
    features: z.array(z.string()).optional().default([]),
    sqft: z.coerce.number().nullable().optional(),
    bedrooms: z.coerce.number().nullable().optional(),
    bathrooms: z.coerce.number().nullable().optional(),
    stories: z.coerce.number().nullable().optional(),
    dimensions: z.string().optional().default(""),
    frameType: z.string().optional().default(""),
    blastRating: z.string().optional(),
    windRating: z.string().optional(),
    snowLoad: z.string().optional(),
    warranty: z.string().optional(),
    filtrationSystem: z.string().optional(),
    occupancyCapacity: z.string().optional(),
    powerSystem: z.string().optional(),
    architecturalStyle: z.string().optional(),
    roofPitch: z.string().optional(),
    series: z.string().optional(),
    floorPlanImage: z.string().nullable().optional(),
    displayOrder: z.coerce.number().nullable().optional(),
    imageAltText: z.string().optional(),
    canonicalUrl: z.string().nullable().optional(),
    videoUrl: z.string().optional().default(""),
    isPublished: z.boolean().optional().default(true),
    isFeatured: z.boolean().optional().default(false),
    seoTitle: z.string().optional().default(""),
    metaDescription: z.string().optional().default(""),
    collectionIds: z.array(z.string()).optional().default([]),
  })
  .passthrough();

export async function GET(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.toLowerCase().trim();
    const category = searchParams.get("category");
    const isPublished = searchParams.get("isPublished");

    let products = await getBombShelterProducts(false);

    if (category && category !== "ALL") {
      products = products.filter(
        (p) =>
          (p.category && p.category.toLowerCase().includes(category.toLowerCase())) ||
          category.toLowerCase().includes((p.category || "").toLowerCase())
      );
    }

    if (isPublished !== null && isPublished !== undefined) {
      const boolVal = isPublished === "true";
      products = products.filter((p: any) => (p.isPublished ?? true) === boolVal);
    }

    if (search) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.id.toLowerCase().includes(search) ||
          (p.category && p.category.toLowerCase().includes(search))
      );
    }

    return NextResponse.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to list shelter products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    if (body.startingPrice === undefined && body.price !== undefined) {
      const parsedPrice = Number(String(body.price).replace(/[^0-9.]/g, ""));
      if (!isNaN(parsedPrice)) body.startingPrice = parsedPrice;
    }
    const input = productSchema.parse(body);
    const saved = await saveBombShelterProduct({
      id: input.slug,
      slug: input.slug,
      name: input.name,
      title: input.name,
      price:
        input.startingPrice > 0
          ? `$${input.startingPrice.toLocaleString("en-US")}`
          : "Call for Quote",
      rawPrice: input.startingPrice,
      startingPrice: input.startingPrice,
      badge: { text: input.category?.toUpperCase() || "SHELTER", color: "red" },
      capacity: input.occupancyCapacity || (input.sqft ? `${input.sqft} Sq Ft` : ""),
      specs:
        input.bedrooms && input.bathrooms
          ? `${input.bedrooms} Bed / ${input.bathrooms} Bath`
          : input.sqft
            ? `${input.sqft} Sq Ft`
            : input.dimensions || "",
      features: input.features,
      imageUrl: input.primaryImage,
      primaryImage: input.primaryImage,
      gallery: input.gallery.length
        ? input.gallery
        : input.primaryImage
          ? [input.primaryImage]
          : [],
      category: input.category,
      tagline: input.tagline,
      description: input.description,
      sqft: input.sqft,
      bedrooms: input.bedrooms,
      bathrooms: input.bathrooms,
      stories: input.stories,
      dimensions: input.dimensions,
      frameType: input.frameType,
      blastRating: input.blastRating,
      windRating: input.windRating,
      snowLoad: input.snowLoad,
      warranty: input.warranty,
      filtrationSystem: input.filtrationSystem,
      occupancyCapacity: input.occupancyCapacity,
      powerSystem: input.powerSystem,
      architecturalStyle: input.architecturalStyle,
      roofPitch: input.roofPitch,
      series: input.series,
      floorPlanImage: input.floorPlanImage,
      displayOrder: input.displayOrder,
      imageAltText: input.imageAltText,
      canonicalUrl: input.canonicalUrl,
      videoUrl: input.videoUrl || undefined,
      isPublished: input.isPublished,
      isFeatured: input.isFeatured,
      seoTitle: input.seoTitle,
      metaDescription: input.metaDescription,
      collectionIds: input.collectionIds,
    });

    return NextResponse.json({
      success: true,
      data: saved,
      message: "Shelter model saved successfully.",
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Please check the product fields.",
            fields: error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Failed to create product." } },
      { status: 500 }
    );
  }
}
