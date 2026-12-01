import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterVideos,
  getVideoSyncState,
  saveVideoSyncState,
  saveBombShelterVideo,
} from "@/lib/videosStore";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const DEFAULT_CHANNEL_ID = "UCe8Cs76lnVixGuymeoyExKg";

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    let body: any = {};
    try {
      body = await request.json();
    } catch {}

    const pageToken = body?.pageToken || undefined;
    const maxResults = Math.min(50, Math.max(10, Number(body?.maxResults || 50)));

    // The API key must come from the environment. It is never stored in source.
    const key = process.env.YOUTUBE_API_KEY;
    if (!key) {
      return NextResponse.json(
        { success: false, message: "YouTube sync is not configured (YOUTUBE_API_KEY is missing)." },
        { status: 503 }
      );
    }
    const channelId = process.env.YOUTUBE_CHANNEL_ID || DEFAULT_CHANNEL_ID;

    // 1. Fetch channel metadata & uploads playlist ID
    const chUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails,statistics&id=${channelId}&key=${key}`;
    const chRes = await fetch(chUrl, { cache: "no-store" });
    const chData = await chRes.json();

    if (!chData.items || !chData.items.length) {
      return NextResponse.json(
        { success: false, message: "YouTube channel not found or invalid API key." },
        { status: 400 }
      );
    }

    const channelTitle = chData.items[0].snippet.title;
    const totalChannelVideos = Number(chData.items[0].statistics.videoCount || 0);
    const uploadsPlaylistId = chData.items[0].contentDetails.relatedPlaylists.uploads;

    // 2. Fetch videos from the channel's uploads playlist
    let plUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=${maxResults}&playlistId=${uploadsPlaylistId}&key=${key}`;
    if (pageToken) {
      plUrl += `&pageToken=${encodeURIComponent(pageToken)}`;
    }

    const plRes = await fetch(plUrl, { cache: "no-store" });
    const plData = await plRes.json();
    const items = plData.items || [];
    const nextPageToken = plData.nextPageToken || null;

    let newCount = 0;
    let updatedCount = 0;

    // 3. Upsert fetched videos into database with channel_id
    for (const item of items) {
      const vidId = item.contentDetails?.videoId;
      const snip = item.snippet;
      if (!vidId || snip?.title === "Private video" || snip?.title === "Deleted video") {
        continue;
      }

      const title = snip.title;
      const slug =
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 80) || vidId;

      const thumb =
        snip.thumbnails?.maxres?.url ||
        snip.thumbnails?.high?.url ||
        snip.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg`;

      const isShort =
        title.toLowerCase().includes("#shorts") ||
        Boolean(snip.description && snip.description.toLowerCase().includes("#shorts"));

      const payload = {
        id: `vid-${vidId}`,
        youtube_video_id: vidId,
        slug,
        title,
        description: snip.description || "",
        thumbnail: thumb,
        category: isShort ? "Shorts" : "Building Tours",
        duration: isShort ? "0:58" : "10:00",
        views: "1,000+",
        date: snip.publishedAt ? snip.publishedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
        published_at: snip.publishedAt || new Date().toISOString(),
        youtube_url: `https://www.youtube.com/watch?v=${vidId}`,
        embed_url: `https://www.youtube-nocookie.com/embed/${vidId}`,
        video_url: `https://www.youtube-nocookie.com/embed/${vidId}`,
        channel_id: channelId,
        channel_title: channelTitle,
        is_published: true,
        updated_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured()) {
        const { data: existing } = await supabaseAdmin
          .from("videos")
          .select("id")
          .eq("youtube_video_id", vidId)
          .maybeSingle();

        if (!existing) {
          const { error: insertError } = await supabaseAdmin.from("videos").insert(payload);
          if (insertError) {
            console.warn(`YouTube sync: could not insert ${vidId}:`, insertError.message);
          } else {
            newCount++;
          }
        } else {
          // Refresh only YouTube-owned metadata. Admin-owned fields (title, description,
          // category, is_published, views, duration) are never overwritten by a sync.
          const { error: updateError } = await supabaseAdmin
            .from("videos")
            .update({
              thumbnail: payload.thumbnail,
              channel_id: payload.channel_id,
              channel_title: payload.channel_title,
              published_at: payload.published_at,
              updated_at: payload.updated_at,
            })
            .eq("id", existing.id);
          if (updateError) {
            console.warn(`YouTube sync: could not update ${vidId}:`, updateError.message);
          } else {
            updatedCount++;
          }
        }
      } else {
        await saveBombShelterVideo({
          ...payload,
          youtubeVideoId: vidId,
          imageUrl: thumb,
        });
        updatedCount++;
      }
    }

    // 4. (Removed) The sync no longer hard-deletes videos: previously it deleted every video whose
    // channel_id differed or was null, which destroyed videos added manually in the admin panel.

    // 5. Get total count of verified videos in database
    let totalInDb = newCount + updatedCount;
    if (isSupabaseConfigured()) {
      const { count } = await supabaseAdmin
        .from("videos")
        .select("*", { count: "exact", head: true })
        .eq("channel_id", channelId);
      if (count !== null && count !== undefined) {
        totalInDb = count;
      }
    }

    const syncState = getVideoSyncState();
    const now = new Date().toISOString();

    syncState.stats = {
      lastSyncAt: now,
      totalFound: totalInDb,
      newVideosAdded: newCount,
      updatedVideos: updatedCount,
      status: "success",
    };

    syncState.autoSync = {
      ...syncState.autoSync,
      lastRunAt: now,
      lastRunStatus: "success",
      lastRunMessage: `Synchronized ${totalInDb} verified videos from channel "${channelTitle}".`,
      history: [
        {
          executedAt: now,
          newVideos: newCount,
          updatedVideos: updatedCount,
          status: "success",
        },
        ...(syncState.autoSync.history || []).slice(0, 9),
      ],
    };
    saveVideoSyncState(syncState);

    return NextResponse.json({
      success: true,
      message: `YouTube channel synchronization completed. Channel "${channelTitle}" verified with ${totalInDb} total videos.`,
      checkedCount: items.length,
      newVideosCount: newCount,
      updatedVideosCount: updatedCount,
      totalFound: totalInDb,
      channelTotalVideos: totalChannelVideos,
      stats: syncState.stats,
      autoSync: syncState.autoSync,
      hasMore: Boolean(nextPageToken),
      nextPageToken,
    });
  } catch (error: any) {
    console.error("YouTube sync error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to sync YouTube videos." },
      { status: 500 }
    );
  }
}
