import { NextResponse } from "next/server";
import { requireBombShelterAdminAuth } from "@/lib/auth";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { getBombShelterLeads } from "@/lib/leadsStore";
import { getBombShelterQuotations } from "@/lib/quotationsStore";
import { getBombShelterProducts } from "@/lib/productStore";
import { getBombShelterCollections } from "@/lib/collectionsStore";
import { getBombShelterFloorPlans } from "@/lib/floorPlansStore";
import { getBombShelterBlogs } from "@/lib/blogStore";
import { getBombShelterVideos } from "@/lib/videosStore";
import { getMemoryPages } from "@/lib/cmsStore";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireBombShelterAdminAuth();
  if (auth instanceof NextResponse) return auth;

  try {
    let totalProducts = 0;
    let totalCollections = 0;
    let totalFloorPlans = 0;
    let totalVideos = 0;
    let publishedBlogs = 0;
    let totalPages = 0;

    // Each metric resolves independently: a failing DB count falls back to the store count for that metric only.
    const dbCount = async (table: string, apply?: (q: any) => any): Promise<number | null> => {
      if (!isSupabaseConfigured()) return null;
      try {
        let q: any = supabaseAdmin.from(table).select("id", { count: "exact", head: true });
        if (apply) q = apply(q);
        const res = await q;
        if (res.error || res.count === null || res.count === undefined) return null;
        return res.count as number;
      } catch (err) {
        console.warn(`Dashboard stats: ${table} count failed`, err);
        return null;
      }
    };

    const [dbProducts, dbCollections, dbFloorPlans, dbVideos, dbPages] = await Promise.all([
      dbCount("products", (q) => q.eq("status", "active")),
      dbCount("collections"),
      dbCount("floor_plans"),
      dbCount("videos"),
      dbCount("pages"),
    ]);

    totalProducts = dbProducts ?? 0;
    totalCollections = dbCollections ?? 0;
    totalFloorPlans = dbFloorPlans ?? 0;
    totalVideos = dbVideos ?? 0;
    totalPages = dbPages ?? 0;

    if (!totalProducts) {
      const prods = await getBombShelterProducts(true);
      totalProducts = prods.length;
    }
    if (!totalCollections) {
      const cols = await getBombShelterCollections();
      totalCollections = cols.length;
    }
    if (!totalFloorPlans) {
      const fps = await getBombShelterFloorPlans();
      totalFloorPlans = fps.length;
    }
    if (!totalVideos) {
      const vids = await getBombShelterVideos();
      totalVideos = vids.length;
    }
    if (!totalPages) {
      totalPages = getMemoryPages().length;
    }
    // blog status lives inside body_html meta (no status column), so always count via the blog store.
    const blogs = await getBombShelterBlogs();
    publishedBlogs = blogs.filter((blog) => blog.published).length;

    const leads = await getBombShelterLeads();
    const quotations = await getBombShelterQuotations();

    const newLeads = leads.filter((l: any) => l.status === "NEW" || l.status === "PENDING").length;
    const pendingQuotes = quotations.filter(
      (q: any) => q.status === "PENDING" || q.status === "SUBMITTED" || q.status === "REVIEW" || q.status === "REVIEWED"
    ).length;

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          totalProducts,
          totalCollections,
          totalFloorPlans,
          totalVideos,
          totalPages,
          publishedBlogs,
          totalLeads: leads.length,
          newLeads,
          totalQuotations: quotations.length,
          pendingQuotations: pendingQuotes,
        },
        recentInquiries: leads.slice(0, 5),
        recentQuotations: quotations.slice(0, 5),
        systemStatus: {
          defconLevel: 1,
          jwtAuth: "ACTIVE",
          dbIsolation: "VERIFIED",
          firewallLockout: "ARMED",
          dbConnected: isSupabaseConfigured(),
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error?.message || "Failed to compile admin stats.",
      },
      { status: 500 }
    );
  }
}
