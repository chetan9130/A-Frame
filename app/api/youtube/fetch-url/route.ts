import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";

export const dynamic = "force-dynamic";

function extractYouTubeVideoId(rawUrl: string): { id: string | null; isShort: boolean } {
  const trimmed = rawUrl.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return { id: trimmed, isShort: false };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.split("/").filter(Boolean)[0] || null;
      return { id, isShort: false };
    }
    if (parsed.pathname.includes("/shorts/")) {
      const parts = parsed.pathname.split("/shorts/");
      const id = parts[1]?.split("/")[0] || null;
      return { id, isShort: true };
    }
    if (parsed.pathname.includes("/embed/")) {
      const parts = parsed.pathname.split("/embed/");
      const id = parts[1]?.split("/")[0] || null;
      return { id, isShort: false };
    }
    const v = parsed.searchParams.get("v");
    if (v) return { id: v, isShort: false };
  } catch {}
  return { id: null, isShort: false };
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const rawUrl = String(body.url || "").trim();
    const { id: youtubeVideoId, isShort } = extractYouTubeVideoId(rawUrl);

    if (!youtubeVideoId) {
      return NextResponse.json(
        { success: false, message: "Invalid YouTube URL or 11-character Video ID." },
        { status: 400 }
      );
    }

    let title = `Amish Built Cabins Feature Video (${youtubeVideoId})`;
    let authorName = "Amish Built Cabins Engineering";
    let thumbnail = `https://i.ytimg.com/vi/${youtubeVideoId}/hqdefault.jpg`;

    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${youtubeVideoId}`
      )}&format=json`;
      const res = await fetch(oembedUrl, { signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        const data = await res.json();
        if (data.title) title = data.title;
        if (data.author_name) authorName = data.author_name;
        if (data.thumbnail_url) thumbnail = data.thumbnail_url;
      }
    } catch {}

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || youtubeVideoId.toLowerCase();

    return NextResponse.json({
      success: true,
      video: {
        id: slug,
        youtubeVideoId,
        slug,
        title,
        description: `Featured video from ${authorName}.`,
        thumbnail,
        duration: isShort ? "0:58" : "08:45",
        views: "1,000+",
        date: new Date().toISOString().slice(0, 10),
        publishedAt: new Date().toISOString(),
        category: isShort ? "Shorts" : "Building Tours",
        youtubeUrl: `https://www.youtube.com/watch?v=${youtubeVideoId}`,
        embedUrl: `https://www.youtube.com/embed/${youtubeVideoId}`,
        isShort,
        isPublished: true,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch YouTube URL details." },
      { status: 500 }
    );
  }
}

