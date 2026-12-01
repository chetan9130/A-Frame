import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterBlogs,
  saveBombShelterBlog,
} from "@/lib/blogStore";

const blogSchema = z.object({
  handle: z.string().optional(),
  slug: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  summary: z.string().optional(),
  excerpt: z.string().optional(),
  body_html: z.string().optional(),
  content: z.string().optional(),
  tags: z.array(z.string()).optional(),
  image_url: z.string().optional(),
  featuredImage: z.string().optional(),
  published: z.boolean().optional(),
  status: z.enum(["PUBLISHED", "DRAFT", "ARCHIVED"]).optional(),
  published_at: z.string().nullable().optional(),
  publishedAt: z.string().optional(),
  author: z.string().optional(),
  seoTitle: z.string().optional(),
  metaDescription: z.string().optional(),
  embeddedVideoUrl: z.string().optional(),
  youtube_video_id: z.string().nullable().optional(),
}).passthrough();

export async function GET() {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const blogs = await getBombShelterBlogs(false);
    return NextResponse.json({
      success: true,
      count: blogs.length,
      data: blogs,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch blogs." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const validated = blogSchema.parse(body);
    const handle = (validated.handle || validated.slug || "").trim();
    if (!handle) {
      return NextResponse.json(
        { success: false, errors: { slug: ["Slug is required"] } },
        { status: 400 }
      );
    }

    const saved = await saveBombShelterBlog({
      ...validated,
      handle,
      title: validated.title,
      summary: validated.summary || validated.excerpt || "",
      body_html: validated.body_html || validated.content || "",
      tags: validated.tags || [],
      image_url: validated.image_url || validated.featuredImage || "/images/hero-bunker.png",
      published: validated.status ? validated.status === "PUBLISHED" : validated.published ?? true,
      status: validated.status,
    });

    return NextResponse.json({
      success: true,
      data: saved,
      message: "Article published.",
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to create article." },
      { status: 500 }
    );
  }
}

