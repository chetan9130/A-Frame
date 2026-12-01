import {
  getVideoSyncState,
  saveVideoSyncState,
  saveBombShelterVideo,
} from "@/lib/videosStore";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import type { AutoSyncConfig, SyncStats } from "@/types/video";

export const DEFAULT_YOUTUBE_CHANNEL_ID = "UCe8Cs76lnVixGuymeoyExKg";

export interface SyncYouTubeOptions {
  pageToken?: string;
  maxResults?: number;
  syncShorts?: boolean;
  trigger?: "manual" | "auto" | "cron";
}

export interface SyncYouTubeOutcome {
  success: boolean;
  statusCode: number;
  message: string;
  checkedCount: number;
  newVideosCount: number;
  updatedVideosCount: number;
  totalFound: number;
  channelTotalVideos: number;
  stats: SyncStats;
  autoSync: AutoSyncConfig;
  hasMore: boolean;
  nextPageToken: string | null;
}

const globalForYouTubeSync = globalThis as unknown as {
  __ytSyncInFlight?: Promise<SyncYouTubeOutcome> | null;
  __ytSyncSchedulerStarted?: boolean;
};

/**
 * Core server-side YouTube channel synchronization.
 * Safe to invoke from admin routes, server-side background scheduler, cron, or public stale-refresh.
 * Deduplicates concurrent runs via an in-flight promise lock.
 */
export async function syncYouTubeChannel(
  options: SyncYouTubeOptions = {}
): Promise<SyncYouTubeOutcome> {
  // Reuse in-flight sync when an automatic/background trigger fires while one is already running
  if (globalForYouTubeSync.__ytSyncInFlight && !options.pageToken) {
    return globalForYouTubeSync.__ytSyncInFlight;
  }

  const runPromise = executeSyncYouTubeChannel(options);
  if (!options.pageToken) {
    globalForYouTubeSync.__ytSyncInFlight = runPromise;
  }

  try {
    return await runPromise;
  } finally {
    if (globalForYouTubeSync.__ytSyncInFlight === runPromise) {
      globalForYouTubeSync.__ytSyncInFlight = null;
    }
  }
}

async function executeSyncYouTubeChannel(
  options: SyncYouTubeOptions
): Promise<SyncYouTubeOutcome> {
  const syncState = getVideoSyncState();
  const intervalMinutes = Math.max(5, Number(syncState.autoSync.intervalMinutes || 60));
  const syncShorts =
    options.syncShorts !== undefined
      ? Boolean(options.syncShorts)
      : syncState.autoSync.syncShorts ?? true;

  const computeNextRunAt = (enabled: boolean) =>
    enabled ? new Date(Date.now() + intervalMinutes * 60 * 1000).toISOString() : null;

  const recordFailure = (message: string, statusCode: number): SyncYouTubeOutcome => {
    const now = new Date().toISOString();
    syncState.stats = {
      ...syncState.stats,
      status: "error",
      errorMessage: message,
    };
    syncState.autoSync = {
      ...syncState.autoSync,
      lastRunAt: now,
      nextRunAt: computeNextRunAt(syncState.autoSync.enabled),
      lastRunStatus: "error",
      lastRunMessage: message,
      history: [
        {
          executedAt: now,
          newVideos: 0,
          updatedVideos: 0,
          status: "error",
        },
        ...(syncState.autoSync.history || []).slice(0, 9),
      ],
    };
    saveVideoSyncState(syncState);

    return {
      success: false,
      statusCode,
      message,
      checkedCount: 0,
      newVideosCount: 0,
      updatedVideosCount: 0,
      totalFound: syncState.stats.totalFound || 0,
      channelTotalVideos: 0,
      stats: syncState.stats,
      autoSync: syncState.autoSync,
      hasMore: false,
      nextPageToken: null,
    };
  };

  try {
    const pageToken = options.pageToken || undefined;
    const maxResults = Math.min(50, Math.max(10, Number(options.maxResults || 50)));

    // The API key must come from the environment. It is never stored in source.
    const key = process.env.YOUTUBE_API_KEY;
    if (!key) {
      return recordFailure(
        "YouTube sync is not configured (YOUTUBE_API_KEY is missing).",
        503
      );
    }

    const channelId = process.env.YOUTUBE_CHANNEL_ID || DEFAULT_YOUTUBE_CHANNEL_ID;

    // 1. Fetch channel metadata & uploads playlist ID
    const chUrl = `https://www.googleapis.com/youtube/v3/channels?part=snippet,contentDetails,statistics&id=${encodeURIComponent(channelId)}&key=${encodeURIComponent(key)}`;
    const chRes = await fetch(chUrl, { cache: "no-store" });
    const chData = await chRes.json();

    if (!chRes.ok || !chData.items || !chData.items.length) {
      const apiErr = chData?.error?.message;
      return recordFailure(
        apiErr
          ? `YouTube API error: ${apiErr}`
          : "YouTube channel not found or invalid API key.",
        400
      );
    }

    const channelTitle = chData.items[0].snippet.title;
    const totalChannelVideos = Number(chData.items[0].statistics.videoCount || 0);
    const uploadsPlaylistId = chData.items[0].contentDetails.relatedPlaylists.uploads;

    // 2. Fetch videos from the channel's uploads playlist
    let plUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=${maxResults}&playlistId=${encodeURIComponent(uploadsPlaylistId)}&key=${encodeURIComponent(key)}`;
    if (pageToken) {
      plUrl += `&pageToken=${encodeURIComponent(pageToken)}`;
    }

    const plRes = await fetch(plUrl, { cache: "no-store" });
    const plData = await plRes.json();
    if (!plRes.ok) {
      return recordFailure(
        plData?.error?.message || "Failed to fetch YouTube uploads playlist.",
        502
      );
    }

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
      const isShort =
        title.toLowerCase().includes("#shorts") ||
        Boolean(snip.description && snip.description.toLowerCase().includes("#shorts"));

      if (isShort && !syncShorts) {
        continue;
      }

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
        date: snip.publishedAt
          ? snip.publishedAt.slice(0, 10)
          : new Date().toISOString().slice(0, 10),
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

    // 4. Get total count of verified videos in database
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

    const now = new Date().toISOString();
    const nextRunAt = computeNextRunAt(syncState.autoSync.enabled);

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
      nextRunAt,
      lastRunStatus: "success",
      lastRunMessage: `Synchronized ${totalInDb} verified videos from channel "${channelTitle}" (+${newCount} new, ${updatedCount} updated).`,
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

    return {
      success: true,
      statusCode: 200,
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
    };
  } catch (error: any) {
    console.error("YouTube sync error:", error);
    return recordFailure(error?.message || "Failed to sync YouTube videos.", 500);
  }
}

/**
 * Checks whether an automatic sync is enabled and due, and runs it in the background
 * without blocking the caller. Safe to call from server components, API routes, or timers.
 */
export function isAutoSyncDue(): boolean {
  if (!process.env.YOUTUBE_API_KEY) return false;
  if (globalForYouTubeSync.__ytSyncInFlight) return false;

  const { autoSync } = getVideoSyncState();
  if (!autoSync.enabled) return false;

  const now = Date.now();
  const intervalMs = Math.max(5, Number(autoSync.intervalMinutes || 60)) * 60 * 1000;

  if (autoSync.nextRunAt) {
    const nextRunMs = new Date(autoSync.nextRunAt).getTime();
    if (!Number.isNaN(nextRunMs)) {
      return now >= nextRunMs;
    }
  }

  if (autoSync.lastRunAt) {
    const lastRunMs = new Date(autoSync.lastRunAt).getTime();
    if (!Number.isNaN(lastRunMs)) {
      return now - lastRunMs >= intervalMs;
    }
  }

  return true;
}

export function triggerAutoSyncIfDue(): void {
  if (!isAutoSyncDue()) return;
  const { autoSync } = getVideoSyncState();
  void syncYouTubeChannel({
    trigger: "auto",
    syncShorts: autoSync.syncShorts ?? true,
  }).catch((err) => {
    console.error("Background YouTube auto-sync error:", err);
  });
}

/**
 * Starts a server-side interval that checks every 60 seconds if a YouTube auto-sync is due.
 * Guarded by a global singleton so it only starts once per Node.js process.
 */
export function startYouTubeAutoSyncScheduler(): void {
  if (globalForYouTubeSync.__ytSyncSchedulerStarted) return;
  globalForYouTubeSync.__ytSyncSchedulerStarted = true;

  // Initial check shortly after server startup so overdue syncs run immediately
  const startupTimer = setTimeout(() => {
    triggerAutoSyncIfDue();
  }, 10_000);
  startupTimer.unref?.();

  // Recurring check every 60 seconds (only actually calls YouTube when nextRunAt is reached)
  const intervalTimer = setInterval(() => {
    triggerAutoSyncIfDue();
  }, 60_000);
  intervalTimer.unref?.();
}
