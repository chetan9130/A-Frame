import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabase, isSupabaseConfigured } from "@/lib/supabase";
import { requireBombShelterAdminRole } from "@/lib/auth";
import fs from "fs";
import path from "path";

export const runtime = "nodejs";

// Server-side map: validated MIME type -> the ONLY extension we will ever store.
// SVG is intentionally not allowed (it can carry script and is served same-origin).
const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

/** Confirms the file's leading bytes match the claimed type (a client-supplied MIME alone is not trusted). */
function matchesMagicBytes(ext: string, b: Buffer): boolean {
  const startsWith = (...bytes: number[]) => bytes.every((v, i) => b[i] === v);
  switch (ext) {
    case "jpg":
      return startsWith(0xff, 0xd8, 0xff);
    case "png":
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case "gif":
      return b.subarray(0, 4).toString("ascii") === "GIF8";
    case "webp":
      return b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP";
    case "avif":
      return b.subarray(4, 8).toString("ascii") === "ftyp";
    case "pdf":
      return b.subarray(0, 5).toString("ascii") === "%PDF-";
    default:
      return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const authResult = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
    if (authResult instanceof NextResponse) {
      return authResult;
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: { message: "No file provided in request." } },
        { status: 400 }
      );
    }

    const fileType = (file.type || "").toLowerCase();
    // Extension is derived from the validated MIME type, never from the client-supplied filename.
    const extension = MIME_TO_EXT[fileType];

    if (!extension) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "File type is not supported. Please upload a JPG, PNG, WebP, AVIF, GIF image or a PDF.",
          },
        },
        { status: 400 }
      );
    }

    // Size limit 30MB
    const MAX_SIZE = 30 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, error: { message: "File exceeds 30MB maximum limit." } },
        { status: 400 }
      );
    }

    // Strictly enforce bombshelters storage folder isolation
    const folder = "bombshelters";
    const baseName = file.name
      .replace(/\.[^/.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .slice(0, 50);
    const fileNameWithExt = `${baseName}-${Date.now()}.${extension}`;
    const storagePath = `${folder}/${fileNameWithExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (!matchesMagicBytes(extension, buffer)) {
      return NextResponse.json(
        { success: false, error: { message: "File contents do not match its declared type." } },
        { status: 400 }
      );
    }

    let finalPublicUrl = "";
    let uploadStorageType: "SUPABASE_CDN" | "LOCAL_STORAGE" = "LOCAL_STORAGE";

    // 1. Attempt upload to Supabase Storage 'media' bucket in folder 'bombshelters'
    const client = supabaseAdmin || supabase;
    if (isSupabaseConfigured() && client?.storage) {
      try {
        const uploadRes = await client.storage
          .from("media")
          .upload(storagePath, buffer, {
            contentType: fileType === "image/jpg" ? "image/jpeg" : fileType,
            upsert: false,
          });

        if (!uploadRes.error && uploadRes.data) {
          const { data: publicUrlData } = client.storage
            .from("media")
            .getPublicUrl(uploadRes.data.path);

          if (publicUrlData?.publicUrl) {
            finalPublicUrl = publicUrlData.publicUrl;
            uploadStorageType = "SUPABASE_CDN";
          }
        }
      } catch (storageErr) {
        console.warn("Supabase storage upload note, using local fallback:", storageErr);
      }
    }

    // 2. Local storage fallback in bombshelters-app/public/uploads/bombshelters
    if (!finalPublicUrl) {
      const publicUploadsDir = path.join(process.cwd(), "public", "uploads", "bombshelters");
      if (!fs.existsSync(publicUploadsDir)) {
        fs.mkdirSync(publicUploadsDir, { recursive: true });
      }

      const localFilePath = path.join(publicUploadsDir, fileNameWithExt);
      fs.writeFileSync(localFilePath, buffer);

      finalPublicUrl = `/uploads/bombshelters/${fileNameWithExt}`;
      uploadStorageType = "LOCAL_STORAGE";
    }

    return NextResponse.json({
      success: true,
      url: finalPublicUrl,
      path: storagePath,
      storageType: uploadStorageType,
      fileName: file.name,
      size: file.size,
      mimeType: fileType,
    });
  } catch (err: any) {
    console.error("BombShelter upload API exception:", err);
    return NextResponse.json(
      { success: false, error: { message: "Internal server error during upload." } },
      { status: 500 }
    );
  }
}

