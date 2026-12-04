import "server-only";
import { unstable_cache } from "next/cache";
import { searchSafe } from "./safeFilter";
import { isSupabaseConfigured, supabaseAdmin } from "./supabase";
import { normalizeVideoItem, readLocalVideos } from "./videosStore";

const PAGE_SIZE = 12;
const channel = process.env.YOUTUBE_CHANNEL_ID || "UCe8Cs76lnVixGuymeoyExKg";

function published(columns: string, search = "", category = "", head = false) {
  let request = supabaseAdmin.from("videos").select(columns, head ? { head: true, count: "exact" } : {})
    .eq("channel_id", channel).eq("is_published", true);
  if (search) request = request.or(`title.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`);
  if (category) request = request.eq("category", category);
  return request;
}

async function categoryNames() {
  const names: string[] = [];
  for (;;) {
    let request = published("category").order("category").limit(1);
    if (names.length) request = request.gt("category", names[names.length - 1]);
    const { data, error } = await request.returns<{ category: string }[]>();
    if (error) throw new Error("Could not load tour categories", { cause: error });
    if (!data?.[0]?.category) return names;
    names.push(data[0].category);
  }
}
const cachedNames = unstable_cache(categoryNames, ["tour-categories", channel], { revalidate: 60 });

async function categoryCounts(search: string) {
  const names = await cachedNames();
  const [all, ...counts] = await Promise.all(["", ...names].map(async name => {
    const { count, error } = await published("id", search, name, true);
    if (error) throw new Error("Could not count published tours", { cause: error });
    return [name, count ?? 0] as [string, number];
  }));
  return { all: all[1], counts };
}
const cachedCounts = unstable_cache(categoryCounts, ["tour-counts", channel], { revalidate: 60 });

function viewNumber(value = "") {
  const text = String(value).replaceAll(",", "");
  return (parseFloat(text) || 0) * (/\d\s*m/i.test(text) ? 1e6 : /\d\s*k/i.test(text) ? 1e3 : 1);
}

// The database stores formatted view counts as text. Sort their numeric values
// using only IDs and counts, then fetch the twelve selected records.
const viewBatch = unstable_cache(async (search: string, category: string, start: number) => {
  const { data, error } = await published("id,views", search, category).order("id").range(start, start + 999)
    .returns<{ id: string; views: string }[]>();
  if (error) throw new Error("Could not load tour view counts", { cause: error });
  return data || [];
}, ["tour-views", channel], { revalidate: 60 });

async function mostViewed(search: string, category: string, total: number, start: number) {
  const rows = [];
  for (let group = 0; group < total; group += 4000) {
    const requests = [];
    for (let offset = group; offset < Math.min(total, group + 4000); offset += 1000) {
      requests.push(viewBatch(search, category, offset));
    }
    rows.push(...(await Promise.all(requests)).flat());
  }
  rows.sort((a, b) => viewNumber(b.views) - viewNumber(a.views));
  const ids = rows.slice(start, start + PAGE_SIZE).map(row => row.id);
  if (!ids.length) return [];
  const { data, error } = await published("*", search, category).in("id", ids);
  if (error) throw new Error("Could not load the most viewed tours", { cause: error });
  const byId = new Map(data.map(normalizeVideoItem).map(video => [video.id, video]));
  return ids.flatMap(id => byId.get(id) || []);
}

function pageInfo(counts: [string, number][], all: number, category: string, requestedPage: number) {
  const total = category ? new Map(counts).get(category) || 0 : all;
  const pages = Math.ceil(total / PAGE_SIZE);
  const page = Math.min(Math.max(1, requestedPage), pages || 1);
  return { counts: counts.filter(([, count]) => count > 0), all, total, pages, page, start: (page - 1) * PAGE_SIZE, pageSize: PAGE_SIZE };
}

export async function getGalleryPage(search: string, category: string, sort: string, requestedPage: number) {
  const query = searchSafe(search);
  if (!isSupabaseConfigured()) {
    const local = readLocalVideos().filter(v => v.isPublished !== false &&
      [v.title, v.description, v.category].some(s => s.toLowerCase().includes(query.toLowerCase())));
    const counts = new Map<string, number>();
    for (const video of local) {
      counts.set(video.category, (counts.get(video.category) || 0) + 1);
      if (video.isShort && video.category !== "Shorts") counts.set("Shorts", (counts.get("Shorts") || 0) + 1);
    }
    const info = pageInfo(Array.from(counts), local.length, category, requestedPage);
    const filtered = local.filter(v => !category || category === v.category || (category === "Shorts" && v.isShort)).sort((a, b) => {
      if (sort === "views") return viewNumber(b.views) - viewNumber(a.views);
      if (sort === "title") return a.title.localeCompare(b.title);
      return (Date.parse(b.publishedAt || b.date || "") || 0) - (Date.parse(a.publishedAt || a.date || "") || 0);
    });
    return { ...info, videos: filtered.slice(info.start, info.start + PAGE_SIZE) };
  }
  const { all, counts } = await cachedCounts(query);
  const info = pageInfo(counts, all, category, requestedPage);
  if (!info.total) return { ...info, videos: [] };
  if (sort === "views") return { ...info, videos: await mostViewed(query, category, info.total, info.start) };
  const { data, error } = await published("*", query, category)
    .order(sort === "title" ? "title" : "published_at", { ascending: sort === "title", nullsFirst: false })
    .order("id").range(info.start, info.start + PAGE_SIZE - 1);
  if (error) throw new Error("Could not load published tours", { cause: error });
  return { ...info, videos: data.map(normalizeVideoItem) };
}
