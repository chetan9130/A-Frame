import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  normalizeVideoItem,
  getBombShelterVideoBySlug,
  saveBombShelterVideo,
  deleteBombShelterVideo,
  getVideoSyncState,
  saveVideoSyncState,
  readLocalVideos,
} from "@/lib/videosStore";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { searchSafe } from "@/lib/safeFilter";
import { syncYouTubeChannel } from "@/lib/youtubeSync";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.max(1, Math.min(200, Number(searchParams.get("limit") || 25)));
    const category = searchParams.get("category") || "All";
    const search = (searchParams.get("search") || "").trim();
    const status = (searchParams.get("status") || "all").toLowerCase();

    const channelId = process.env.YOUTUBE_CHANNEL_ID || "UCe8Cs76lnVixGuymeoyExKg";

    if (isSupabaseConfigured()) {
      let query = supabaseAdmin
        .from("videos")
        .select("*", { count: "exact" })
        .eq("channel_id", channelId)
        .order("published_at", { ascending: false });

      if (category && category !== "All") {
        if (category === "Shorts") {
          query = query.or("category.eq.Shorts,title.ilike.%#shorts%");
        } else {
          query = query.eq("category", category);
        }
      }

      if (status === "published") {
        query = query.eq("is_published", true);
      } else if (status === "draft") {
        query = query.eq("is_published", false);
      }

      if (search) {
        query = query.or(`title.ilike.%${searchSafe(search)}%,description.ilike.%${searchSafe(search)}%,youtube_video_id.ilike.%${searchSafe(search)}%`);
      }

      const startIdx = (page - 1) * limit;
      query = query.range(startIdx, startIdx + limit - 1);

      const { data, count, error } = await query;

      if (!error && data) {
        const totalCount = count || data.length;
        const totalPages = Math.max(1, Math.ceil(totalCount / limit));
        const paginated = data.map(normalizeVideoItem);

        const syncState = getVideoSyncState();
        syncState.stats.totalFound = totalCount;

        return NextResponse.json({
          success: true,
          data: paginated,
          videos: paginated,
          stats: syncState.stats,
          autoSync: syncState.autoSync,
          page,
          limit,
          totalCount,
          count: totalCount,
          totalPages,
        });
      }
    }

    // Fallback to local
    const allVideos = readLocalVideos();
    const filtered = allVideos.filter((v) => {
      if (category && category !== "All") {
        if (category === "Shorts") {
          if (!v.isShort && v.category !== "Shorts") return false;
        } else if (v.category !== category) {
          return false;
        }
      }
      if (status === "published" && v.isPublished === false) return false;
      if (status === "draft" && v.isPublished !== false) return false;
      if (search) {
        const hay = `${v.title} ${v.description || ""} ${v.slug} ${v.youtubeVideoId || ""}`.toLowerCase();
        if (!hay.includes(search.toLowerCase())) return false;
      }
      return true;
    });

    const totalCount = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalCount / limit));
    const startIdx = (page - 1) * limit;
    const paginated = filtered.slice(startIdx, startIdx + limit);

    const syncState = getVideoSyncState();
    syncState.stats.totalFound = totalCount;

    return NextResponse.json({
      success: true,
      data: paginated,
      videos: paginated,
      stats: syncState.stats,
      autoSync: syncState.autoSync,
      page,
      limit,
      totalCount,
      count: totalCount,
      totalPages,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch videos." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const action = body.action;

    if (action === "updateAutoSync") {
      const syncState = getVideoSyncState();
      const enabled = body.enabled !== undefined ? Boolean(body.enabled) : syncState.autoSync.enabled;
      const intervalMinutes = Number(body.intervalMinutes || syncState.autoSync.intervalMinutes || 60);
      const nextRunAt = enabled
        ? new Date(Date.now() + intervalMinutes * 60 * 1000).toISOString()
        : null;
      syncState.autoSync = {
        ...syncState.autoSync,
        enabled,
        intervalMinutes,
        syncShorts: body.syncShorts !== undefined ? Boolean(body.syncShorts) : syncState.autoSync.syncShorts,
        syncScope: body.syncScope || syncState.autoSync.syncScope || "latest",
        nextRunAt,
      };
      saveVideoSyncState(syncState);
      return NextResponse.json({ success: true, autoSync: syncState.autoSync });
    }

    if (action === "triggerAutoSync") {
      const syncState = getVideoSyncState();
      const result = await syncYouTubeChannel({
        trigger: "auto",
        syncShorts: syncState.autoSync.syncShorts ?? true,
      });
      return NextResponse.json(
        {
          success: result.success,
          message: result.message,
          stats: result.stats,
          autoSync: result.autoSync,
          syncResult: {
            checkedCount: result.checkedCount,
            newVideosCount: result.newVideosCount,
            updatedVideosCount: result.updatedVideosCount,
          },
        },
        { status: result.statusCode }
      );
    }

    if (action === "togglePublish") {
      const targetId = String(body.id || "");
      const existing = await getBombShelterVideoBySlug(targetId);
      if (!existing) {
        return NextResponse.json({ success: false, message: "Video not found." }, { status: 404 });
      }
      const saved = await saveBombShelterVideo({
        ...existing,
        isPublished: Boolean(body.isPublished),
      });
      return NextResponse.json({ success: true, data: saved });
    }

    if (action === "deleteLocal") {
      const targetId = String(body.id || "");
      await deleteBombShelterVideo(targetId);
      return NextResponse.json({ success: true, message: "Video deleted." });
    }

    if (action === "upsertManual") {
      const vData = body.videoData || body;
      const ytId = vData.youtubeVideoId || vData.youtubeId || "dQw4w9WgXcQ";
      const slug =
        vData.slug ||
        String(vData.title || `video-${Date.now()}`)
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");
      const saved = await saveBombShelterVideo({
        id: vData.id || slug,
        slug,
        title: vData.title || "Untitled Video",
        category: vData.category || "Building Tours",
        duration: vData.duration || "5:00",
        imageUrl: vData.thumbnail || vData.imageUrl || `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        thumbnail: vData.thumbnail || vData.imageUrl || `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        description: vData.description || "",
        youtubeId: ytId,
        youtubeVideoId: ytId,
        isPublished: vData.isPublished !== undefined ? Boolean(vData.isPublished) : true,
      });
      return NextResponse.json({ success: true, data: saved, video: saved });
    }

    return NextResponse.json({ success: false, message: `Unknown action "${action}".` }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to process video action." },
      { status: 500 }
    );
  }
}

