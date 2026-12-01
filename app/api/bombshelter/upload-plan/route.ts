import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { throttlePublicWrite } from "@/lib/publicRateLimit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_SIZE = 10 * 1024 * 1024;

// Extension is derived ONLY from this server-side map, never from the client filename.
const MIME_TO_EXT: Record<string, string> = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp",
};

function matchesMagicBytes(ext: string, b: Buffer): boolean {
  const startsWith = (...bytes: number[]) => bytes.every((v, i) => b[i] === v);
  switch (ext) {
    case "pdf":
      return b.subarray(0, 5).toString("ascii") === "%PDF-";
    case "png":
      return startsWith(0x89, 0x50, 0x4e, 0x47);
    case "jpg":
      return startsWith(0xff, 0xd8, 0xff);
    case "webp":
      return b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP";
    default:
      return false;
  }
}

function fail(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function POST(req: NextRequest) {
  try {
    const blocked = throttlePublicWrite(req, "upload-plan", 4, 10 * 60 * 1000);
    if (blocked) return blocked;

    // Cheap pre-check before buffering the body (multipart overhead allowance).
    const len = Number(req.headers.get("content-length") || 0);
    if (len > MAX_SIZE + 64 * 1024) return fail("File exceeds the 10MB limit.", 413);

    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("No file provided.", 400);

    const ext = MIME_TO_EXT[(file.type || "").toLowerCase()];
    if (!ext) return fail("Unsupported file type. Please upload a PDF, PNG, JPG or WebP file.", 400);
    if (file.size <= 0) return fail("The uploaded file is empty.", 400);
    if (file.size > MAX_SIZE) return fail("File exceeds the 10MB limit.", 413);

    const buffer = Buffer.from(await file.arrayBuffer());
    if (!matchesMagicBytes(ext, buffer)) {
      return fail("File contents do not match its declared type.", 400);
    }

    if (!isSupabaseConfigured() || !supabaseAdmin?.storage) {
      return fail("File uploads are temporarily unavailable. Please contact us directly.", 503);
    }

    const storagePath = `customer-plans/${randomUUID()}.${ext}`;
    const contentType = ext === "jpg" ? "image/jpeg" : (file.type || "").toLowerCase().replace("image/jpg", "image/jpeg");

    const { data, error } = await supabaseAdmin.storage
      .from("media")
      .upload(storagePath, buffer, { contentType, upsert: false });

    if (error || !data) {
      console.error("upload-plan storage error:", error?.message);
      return fail("File uploads are temporarily unavailable. Please try again later.", 503);
    }

    return NextResponse.json({ success: true, path: data.path, size: file.size });
  } catch (err) {
    console.error("upload-plan exception:", err);
    return fail("Internal server error during upload.", 500);
  }
}
