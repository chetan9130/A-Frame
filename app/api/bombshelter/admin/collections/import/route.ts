import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  const startTime = Date.now();
  const form = await request.formData();
  const file = form.get("file");
  const isDryRun = String(form.get("isDryRun") || "false") === "true";

  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: { message: "CSV or Excel file is required." } },
      { status: 400 }
    );
  }

  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  const isMatrixifyFormat = headers.some((h) =>
    ["Handle", "Title", "Body HTML", "Smart Collection", "Custom Collection", "Rule: Product Column"].includes(h)
  );

  let imported = 0;
  let updated = 0;
  let rejectedCount = 0;
  let totalProductLinksFound = 0;
  let totalRulesPreserved = 0;
  const uniqueHandles = new Set<string>();

  for (const row of rows) {
    const title = String(
      row.title || row.Title || row.name || row.Name || row["Collection title"] || ""
    ).trim();
    if (!title) {
      rejectedCount++;
      continue;
    }
    const handle = String(row.handle || row.Handle || row.slug || row.Slug || title)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    uniqueHandles.add(handle);

    if (row["Product: Handle"] || row["Product: ID"]) totalProductLinksFound++;
    if (row["Rule: Product Column"] || row["Rules"]) totalRulesPreserved++;

    if (!isDryRun && isSupabaseConfigured()) {
      const payload = {
        handle,
        title,
        description_html: String(
          row.description_html || row["Body HTML"] || row.description || row.Description || ""
        ),
        tagline: String(row.tagline || row.Tagline || "") || null,
        image: String(row.image || row.Image || row["Image Src"] || row.image_url || "") || null,
        banner_image: String(row.banner_image || row.bannerImage || "") || null,
        published: String(row.published || row.Published || "true").toLowerCase() !== "false",
        is_featured:
          String(row.is_featured || row.isFeatured || "false").toLowerCase() === "true",
      };
      const { data: existing, error: lookupError } = await supabaseAdmin
        .from("collections")
        .select("id")
        .eq("handle", handle)
        .maybeSingle();
      if (lookupError) {
        return NextResponse.json(
          { success: false, error: { message: lookupError.message } },
          { status: 400 }
        );
      }
      const result = existing?.id
        ? await supabaseAdmin.from("collections").update(payload).eq("id", existing.id)
        : await supabaseAdmin.from("collections").insert(payload);
      if (result.error) {
        return NextResponse.json(
          { success: false, error: { message: result.error.message } },
          { status: 400 }
        );
      }
      existing?.id ? updated++ : imported++;
    } else {
      imported++;
    }
  }

  const validCount = imported + updated;
  return NextResponse.json({
    success: true,
    isDryRun,
    headerAnalysis: {
      isMatrixifyFormat,
      headers,
    },
    summary: {
      totalRows: rows.length,
      sourceRowCount: rows.length,
      uniqueCollectionCount: uniqueHandles.size,
      validCollectionCount: validCount,
      totalProductLinksFound,
      totalRulesPreserved,
      rejectedCount,
      durationMs: Math.max(1, Date.now() - startTime),
      imported,
      updated,
    },
  });
}
