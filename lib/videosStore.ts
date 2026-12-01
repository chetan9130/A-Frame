import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { unstable_noStore as noStore } from "next/cache";
import { VIDEOS, VideoItem as BaseVideoItem } from "../data/videos";
import { supabase, supabaseAdmin, isSupabaseConfigured } from "./supabase";
import { SyncStats, AutoSyncConfig } from "@/types/video";

export interface VideoItem extends BaseVideoItem {
  id?: string;
  youtubeVideoId?: string;
  thumbnail?: string;
  publishedAt?: string;
  views?: string;
  viewCount?: string;
  date?: string;
  videoUrl?: string;
  youtubeUrl?: string;
  embedUrl?: string;
  isShort?: boolean;
  isPublished?: boolean;
}

const DATA_DIR = path.join(process.cwd(), "data");
const VIDEOS_FILE = path.join(DATA_DIR, "custom_videos.json");
const SYNC_STATE_FILE = path.join(DATA_DIR, "youtube_sync_state.json");
let memoryVideos: VideoItem[] | null = null;
let memorySyncState: { stats: SyncStats; autoSync: AutoSyncConfig } | null = null;

function ensureDataDirectory() {
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (err) {
    console.error("Error creating data directory:", err);
  }
}

export function normalizeVideoItem(v: any): VideoItem {
  const youtubeId = v.youtubeVideoId || v.youtube_video_id || v.youtubeId || "dQw4w9WgXcQ";
  const slug = v.slug || v.id || youtubeId;
  const thumb =
    v.thumbnail ||
    v.imageUrl ||
    (youtubeId && youtubeId !== "dQw4w9WgXcQ"
      ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
      : "/images/hillside-bunker.png");
  const publishedAt = v.publishedAt || v.published_at || v.created_at || new Date().toISOString();
  const isPublished = v.isPublished !== undefined ? Boolean(v.isPublished) : v.is_published !== undefined ? Boolean(v.is_published) : true;
  const isShort = Boolean(v.isShort ?? v.is_short ?? v.category === "Shorts");
  const views = String(v.viewCount ?? v.view_count ?? v.views ?? "1,240");
  return {
    id: String(v.id || slug),
    slug: String(slug),
    youtubeId: String(youtubeId),
    youtubeVideoId: String(youtubeId),
    title: v.title || "Untitled Video",
    category: v.category || "Building Tours",
    duration: v.duration || "10:00",
    imageUrl: thumb,
    thumbnail: thumb,
    description: v.description || "",
    publishedAt,
    date: v.date || publishedAt.slice(0, 10),
    views,
    viewCount: views,
    videoUrl: v.videoUrl || v.video_url || `https://www.youtube.com/watch?v=${youtubeId}`,
    youtubeUrl: `https://www.youtube.com/watch?v=${youtubeId}`,
    embedUrl: `https://www.youtube.com/embed/${youtubeId}`,
    isShort,
    isPublished,
  };
}

export function readLocalVideos(): VideoItem[] {
  if (memoryVideos) return memoryVideos;
  const defaults = VIDEOS.map(normalizeVideoItem);
  if (process.env.VERCEL) return defaults;
  try {
    ensureDataDirectory();
    if (!fs.existsSync(VIDEOS_FILE)) {
      fs.writeFileSync(VIDEOS_FILE, JSON.stringify(defaults, null, 2), "utf-8");
      memoryVideos = defaults;
      return defaults;
    }
    const data = fs.readFileSync(VIDEOS_FILE, "utf-8");
    const parsed = JSON.parse(data);
    const list = Array.isArray(parsed) && parsed.length > 0 ? parsed.map(normalizeVideoItem) : defaults;
    memoryVideos = list;
    return list;
  } catch (error) {
    console.error("Error reading custom_videos.json:", error);
    return defaults;
  }
}

export function writeLocalVideos(videos: VideoItem[]): void {
  const normalized = videos.map(normalizeVideoItem);
  memoryVideos = normalized;
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(VIDEOS_FILE, JSON.stringify(normalized, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing to custom_videos.json:", error);
  }
}

export function getVideoSyncState(): { stats: SyncStats; autoSync: AutoSyncConfig } {
  if (memorySyncState) return memorySyncState;
  const now = new Date();
  const nextRun = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
  const defaultState: { stats: SyncStats; autoSync: AutoSyncConfig } = {
    stats: {
      lastSyncAt: now.toISOString(),
      totalFound: VIDEOS.length,
      newVideosAdded: 0,
      updatedVideos: 0,
      status: "success",
    },
    autoSync: {
      // Off by default: there is no server-side scheduler, so a "due" auto-sync could only ever be
      // fired by an open admin tab. Videos are synced on demand from Admin > Videos.
      enabled: false,
      intervalMinutes: 60,
      syncShorts: true,
      syncScope: "latest",
      lastRunAt: now.toISOString(),
      nextRunAt: nextRun,
      lastRunStatus: "success",
      lastRunMessage: "Synchronized channel feed.",
      history: [
        {
          executedAt: now.toISOString(),
          newVideos: 0,
          updatedVideos: VIDEOS.length,
          status: "success",
        },
      ],
    },
  };
  if (process.env.VERCEL) {
    memorySyncState = defaultState;
    return defaultState;
  }
  try {
    ensureDataDirectory();
    if (fs.existsSync(SYNC_STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(SYNC_STATE_FILE, "utf-8"));
      if (parsed && parsed.stats && parsed.autoSync) {
        // There is no server-side scheduler, so a persisted "enabled" flag must not make the admin
        // page fire a sync on load. The admin can switch it on again for the current session.
        parsed.autoSync.enabled = false;
        memorySyncState = parsed;
        return parsed;
      }
    }
  } catch {}
  memorySyncState = defaultState;
  return defaultState;
}

export function saveVideoSyncState(state: { stats: SyncStats; autoSync: AutoSyncConfig }): void {
  memorySyncState = state;
  if (process.env.VERCEL) return;
  try {
    ensureDataDirectory();
    fs.writeFileSync(SYNC_STATE_FILE, JSON.stringify(state, null, 2), "utf-8");
  } catch {}
}

/**
 * Fetch videos (optionally including unpublished for Admin)
 */
export async function getBombShelterVideos(limit = 200, includeUnpublished = false): Promise<VideoItem[]> {
  try {
    noStore();
  } catch {}
  if (isSupabaseConfigured()) {
    try {
      const channelId = process.env.YOUTUBE_CHANNEL_ID || "UCe8Cs76lnVixGuymeoyExKg";
      let query = (supabaseAdmin || supabase)
        .from("videos")
        .select("*")
        .eq("channel_id", channelId)
        .order("published_at", { ascending: false })
        .limit(limit);

      if (!includeUnpublished) {
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;

      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map(normalizeVideoItem);
      }
    } catch (e) {
      console.warn("Supabase videos fetch error, fallback to local:", e);
    }
  }

  const local = readLocalVideos();
  return includeUnpublished ? local : local.filter((v) => v.isPublished !== false);
}

/**
 * Get a single video by slug or youtube ID
 */
export async function getBombShelterVideoBySlug(slug: string): Promise<VideoItem | null> {
  try {
    noStore();
  } catch {}
  // Slugs / ids are interpolated into a PostgREST .or() filter below: reject filter-syntax characters.
  if (typeof slug !== "string" || !/^[A-Za-z0-9_-]{1,200}$/.test(slug)) {
    return null;
  }
  if (isSupabaseConfigured()) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slug);
      const filterStr = isUuid
        ? `id.eq.${slug},slug.eq.${slug},youtube_video_id.eq.${slug}`
        : `slug.eq.${slug},youtube_video_id.eq.${slug}`;
      const { data, error } = await (supabaseAdmin || supabase)
        .from("videos")
        .select("*")
        .or(filterStr)
        .maybeSingle();

      if (!error && data) {
        return normalizeVideoItem(data);
      }
    } catch (e) {
      console.warn("Supabase single video fetch error:", e);
    }
  }

  const all = await getBombShelterVideos(500, true);
  const lower = slug.toLowerCase();
  return (
    all.find(
      (v) =>
        v.slug.toLowerCase() === lower ||
        (v.id && v.id.toLowerCase() === lower) ||
        v.youtubeId === slug ||
        v.youtubeVideoId === slug
    ) || null
  );
}

export async function saveBombShelterVideo(video: Partial<VideoItem> & { title: string }): Promise<VideoItem> {
  const normalized = normalizeVideoItem(video);

  if (isSupabaseConfigured()) {
    try {
      // channel_id must be set or the public/admin lists (which filter by channel) never show the video.
      const payload: Record<string, any> = {
        channel_id: process.env.YOUTUBE_CHANNEL_ID || "UCe8Cs76lnVixGuymeoyExKg",
        youtube_video_id: normalized.youtubeVideoId || normalized.youtubeId,
        slug: normalized.slug,
        title: normalized.title,
        description: normalized.description || "",
        thumbnail: normalized.thumbnail || normalized.imageUrl,
        date: normalized.date || new Date().toISOString().slice(0, 10),
        duration: normalized.duration || "10:00",
        views: normalized.viewCount || normalized.views || "0",
        category: normalized.isShort ? "Shorts" : (normalized.category || "Building Tours"),
        youtube_url: normalized.youtubeUrl || `https://www.youtube.com/watch?v=${normalized.youtubeVideoId}`,
        embed_url: normalized.embedUrl || `https://www.youtube.com/embed/${normalized.youtubeVideoId}`,
        is_published: normalized.isPublished !== false,
        updated_at: new Date().toISOString(),
      };

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(normalized.id || ""));
      // Values are interpolated into a PostgREST filter: refuse anything with filter syntax chars.
      const safeFilterValue = (v: unknown) => /^[A-Za-z0-9_-]+$/.test(String(v ?? ""));
      if (!safeFilterValue(payload.youtube_video_id) || !safeFilterValue(payload.slug)) {
        throw new Error("Invalid video id or slug.");
      }
      const orExpr = isUuid
        ? `id.eq.${normalized.id},youtube_video_id.eq.${payload.youtube_video_id},slug.eq.${payload.slug}`
        : `youtube_video_id.eq.${payload.youtube_video_id},slug.eq.${payload.slug}`;

      const { data: existing } = await supabaseAdmin
        .from("videos")
        .select("id")
        .or(orExpr)
        .limit(1)
        .maybeSingle();

      const res = existing?.id
        ? await supabaseAdmin.from("videos").update(payload).eq("id", existing.id).select("*").single()
        : await supabaseAdmin
            .from("videos")
            .insert({
              id: isUuid ? normalized.id : randomUUID(),
              published_at: new Date().toISOString(),
              ...payload,
            })
            .select("*")
            .single();

      if (!res.error && res.data) {
        const saved = normalizeVideoItem(res.data);
        const list = [...readLocalVideos()];
        const idx = list.findIndex(
          (v) => v.id === saved.id || v.slug === saved.slug || v.youtubeVideoId === saved.youtubeVideoId
        );
        if (idx !== -1) list[idx] = saved;
        else list.unshift(saved);
        writeLocalVideos(list);
        return saved;
      }
    } catch (err) {
      console.warn("Supabase video save fallback:", err);
    }
  }

  const list = [...readLocalVideos()];
  const idx = list.findIndex(
    (v) =>
      v.slug === normalized.slug ||
      v.id === normalized.id ||
      (normalized.youtubeVideoId && v.youtubeVideoId === normalized.youtubeVideoId)
  );
  if (idx !== -1) {
    list[idx] = normalized;
  } else {
    list.unshift(normalized);
  }
  writeLocalVideos(list);
  return normalized;
}

export async function deleteBombShelterVideo(idOrSlug: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
      const orExpr = isUuid
        ? `id.eq.${idOrSlug},slug.eq.${idOrSlug},youtube_video_id.eq.${idOrSlug}`
        : `slug.eq.${idOrSlug},youtube_video_id.eq.${idOrSlug}`;
      await supabaseAdmin
        .from("videos")
        .delete()
        .or(orExpr);
    } catch (err) {
      console.warn("Supabase video delete note:", err);
    }
  }
  const list = readLocalVideos();
  const filtered = list.filter(
    (v) => v.slug !== idOrSlug && v.id !== idOrSlug && v.youtubeVideoId !== idOrSlug && v.youtubeId !== idOrSlug
  );
  writeLocalVideos(filtered);
  return true;
}
