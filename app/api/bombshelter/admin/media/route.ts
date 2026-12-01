import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabase, isSupabaseConfigured } from "@/lib/supabase";
import { requireBombShelterAdminRole } from "@/lib/auth";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

interface StoredCustomMedia {
  id: string;
  filename: string;
  file_path: string;
  public_url: string;
  mime_type: string;
  file_size?: number;
  alt_text?: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const CUSTOM_MEDIA_FILE = path.join(DATA_DIR, "custom_media.json");
let memoryCustomMedia: StoredCustomMedia[] | null = null;
const deletedMediaIds = new Set<string>();

function inferMimeType(nameOrUrl: string): string {
  const lower = nameOrUrl.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".svg")) return "image/svg+xml";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".dwg") || lower.endsWith(".dxf")) return "application/acad";
  return "image/jpeg";
}

function readCustomMedia(): StoredCustomMedia[] {
  if (memoryCustomMedia) return memoryCustomMedia;
  if (process.env.VERCEL) return [];
  try {
    if (!fs.existsSync(CUSTOM_MEDIA_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(CUSTOM_MEDIA_FILE, "utf-8"));
    if (Array.isArray(parsed)) {
      memoryCustomMedia = parsed;
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

function writeCustomMedia(list: StoredCustomMedia[]): void {
  memoryCustomMedia = list;
  if (process.env.VERCEL) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(CUSTOM_MEDIA_FILE, JSON.stringify(list, null, 2), "utf-8");
  } catch {}
}

export async function GET(req: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const mimeTypeFilter = (searchParams.get("mimeType") || "ALL").trim().toLowerCase();

    const assets: Array<{
      id: string;
      filename: string;
      file_path: string;
      public_url: string;
      mime_type: string;
      file_size?: number;
      alt_text?: string;
      created_at?: string;
      name: string;
      url: string;
      size?: number;
      createdAt?: string;
    }> = [];

    const addAsset = (item: {
      id: string;
      filename: string;
      file_path: string;
      public_url: string;
      mime_type?: string;
      file_size?: number;
      alt_text?: string;
      created_at?: string;
    }) => {
      if (deletedMediaIds.has(item.id) || deletedMediaIds.has(item.filename)) return;
      if (assets.some((a) => a.id === item.id || a.public_url === item.public_url)) return;
      const mime = item.mime_type || inferMimeType(item.filename || item.public_url);
      const createdAt = item.created_at || new Date().toISOString();
      assets.push({
        id: item.id,
        filename: item.filename,
        file_path: item.file_path,
        public_url: item.public_url,
        mime_type: mime,
        file_size: item.file_size,
        alt_text: item.alt_text || item.filename.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "),
        created_at: createdAt,
        name: item.filename,
        url: item.public_url,
        size: item.file_size,
        createdAt,
      });
    };

    // 0. Registered custom media
    for (const custom of readCustomMedia()) {
      addAsset(custom);
    }

    // 1. Supabase Storage under folder 'bombshelters'
    const client = supabaseAdmin || supabase;
    if (isSupabaseConfigured() && client?.storage) {
      try {
        const { data, error } = await client.storage
          .from("media")
          .list("bombshelters", { limit: 100, sortBy: { column: "created_at", order: "desc" } });

        if (!error && Array.isArray(data)) {
          for (const item of data) {
            if (item.name && !item.name.startsWith(".")) {
              const { data: urlData } = client.storage
                .from("media")
                .getPublicUrl(`bombshelters/${item.name}`);

              if (urlData?.publicUrl) {
                addAsset({
                  id: item.id || item.name,
                  filename: item.name,
                  file_path: `bombshelters/${item.name}`,
                  public_url: urlData.publicUrl,
                  mime_type: item.metadata?.mimetype || inferMimeType(item.name),
                  file_size: item.metadata?.size,
                  created_at: item.created_at || undefined,
                });
              }
            }
          }
        }
      } catch (err) {
        console.warn("Supabase storage list note:", err);
      }
    }

    // 2. Local uploads folder
    const localDir = path.join(process.cwd(), "public", "uploads", "bombshelters");
    if (fs.existsSync(localDir)) {
      try {
        const files = fs.readdirSync(localDir);
        for (const file of files) {
          if (file.startsWith(".")) continue;
          const stat = fs.statSync(path.join(localDir, file));
          addAsset({
            id: file,
            filename: file,
            file_path: `/uploads/bombshelters/${file}`,
            public_url: `/uploads/bombshelters/${file}`,
            mime_type: inferMimeType(file),
            file_size: stat.size,
            created_at: stat.birthtime.toISOString(),
          });
        }
      } catch {}
    }

    // 3. Built-in public images
    const publicImages = [
      { name: "hillside-bunker.png", url: "/images/hillside-bunker.png" },
      { name: "hero-bg.png", url: "/images/hero-bg.png" },
      { name: "cat-bomb-shelters.png", url: "/images/cat-bomb-shelters.png" },
      { name: "cat-storm-shelters.png", url: "/images/cat-storm-shelters.png" },
      { name: "cat-safe-rooms.png", url: "/images/cat-safe-rooms.png" },
      { name: "cat-luxury-bunkers.png", url: "/images/cat-luxury-bunkers.png" },
      { name: "cat-steel-framed-homes.png", url: "/images/cat-steel-framed-homes.png" },
      { name: "cat-cabins.png", url: "/images/cat-cabins.png" },
    ];
    for (const img of publicImages) {
      addAsset({
        id: img.name,
        filename: img.name,
        file_path: img.url,
        public_url: img.url,
        mime_type: inferMimeType(img.name),
      });
    }

    const filtered = assets.filter((a) => {
      if (search) {
        const hay = `${a.filename} ${a.alt_text || ""} ${a.public_url}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      if (mimeTypeFilter && mimeTypeFilter !== "all") {
        if (mimeTypeFilter === "image" && !a.mime_type.startsWith("image/")) return false;
        if (mimeTypeFilter === "pdf" && !a.mime_type.includes("pdf")) return false;
        if (mimeTypeFilter === "cad" && !a.mime_type.includes("acad") && !a.filename.match(/\.(dwg|dxf)$/i)) return false;
        if (!["image", "pdf", "cad"].includes(mimeTypeFilter) && !a.mime_type.toLowerCase().includes(mimeTypeFilter)) {
          return false;
        }
      }
      return true;
    });

    return NextResponse.json({
      success: true,
      count: filtered.length,
      data: filtered,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to list media." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const publicUrl = String(body.publicUrl || body.public_url || body.url || "").trim();
    if (!publicUrl) {
      return NextResponse.json(
        { success: false, error: { message: "publicUrl is required." } },
        { status: 400 }
      );
    }
    const isHttpUrl = /^https?:\/\/[^\s]+$/i.test(publicUrl);
    const isSiteRelative = /^\/(?![\/\\])[^\s]*$/.test(publicUrl);
    if (!isHttpUrl && !isSiteRelative) {
      return NextResponse.json(
        { success: false, error: { message: "publicUrl must be an http(s) URL or a site-relative path starting with a single '/'." } },
        { status: 400 }
      );
    }
    const rawMime = body.mimeType || body.mime_type;
    if (rawMime !== undefined && rawMime !== null && rawMime !== "" && !/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(String(rawMime))) {
      return NextResponse.json(
        { success: false, error: { message: "mimeType is invalid." } },
        { status: 400 }
      );
    }
    const filename = String(body.filename || publicUrl.split("/").pop() || `asset-${Date.now()}.jpg`).trim();
    const newItem: StoredCustomMedia = {
      id: `media_${Date.now()}`,
      filename,
      file_path: publicUrl,
      public_url: publicUrl,
      mime_type: rawMime ? String(rawMime) : inferMimeType(filename || publicUrl),
      file_size: body.fileSize ? Number(body.fileSize) : undefined,
      alt_text: body.altText || body.alt_text || filename,
      created_at: new Date().toISOString(),
    };

    const current = readCustomMedia();
    writeCustomMedia([newItem, ...current]);

    return NextResponse.json({
      success: true,
      data: {
        ...newItem,
        name: newItem.filename,
        url: newItem.public_url,
        createdAt: newItem.created_at,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: { message: error?.message || "Failed to register media asset." } },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(req.url);
    const fileName = searchParams.get("file") || searchParams.get("id");

    if (!fileName) {
      return NextResponse.json(
        { success: false, message: "File name or ID is required." },
        { status: 400 }
      );
    }

    deletedMediaIds.add(fileName);

    const customList = readCustomMedia();
    if (customList.some((c) => c.id === fileName || c.filename === fileName)) {
      writeCustomMedia(customList.filter((c) => c.id !== fileName && c.filename !== fileName));
    }

    // Sanitize file name to prevent directory traversal
    const safeName = path.basename(fileName);
    deletedMediaIds.add(safeName);

    // 1. Delete from Supabase storage if configured
    const client = supabaseAdmin || supabase;
    if (isSupabaseConfigured() && client?.storage) {
      try {
        await client.storage.from("media").remove([`bombshelters/${safeName}`]);
      } catch {}
    }

    // 2. Delete from local storage
    const localPath = path.join(process.cwd(), "public", "uploads", "bombshelters", safeName);
    if (fs.existsSync(localPath)) {
      try {
        fs.unlinkSync(localPath);
      } catch {}
    }

    return NextResponse.json({
      success: true,
      message: `File '${safeName}' deleted.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to delete file." },
      { status: 500 }
    );
  }
}
