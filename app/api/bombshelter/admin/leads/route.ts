import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { getBombShelterLeads } from "@/lib/leadsStore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SALES"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const sourceFilter = searchParams.get("source");
    const search = searchParams.get("search")?.toLowerCase();

    let leads = await getBombShelterLeads();

    if (status && status !== "ALL") {
      leads = leads.filter((l) => l.status === status);
    }

    if (sourceFilter && sourceFilter !== "ALL") {
      leads = leads.filter((l) => {
        const details = `${l.source || ""} ${l.project_type || ""} ${l.enquiry_details || ""} ${l.notes || ""}`.toUpperCase();
        if (sourceFilter === "QUOTE_WIZARD") return details.includes("QUOTE") || details.includes("QUOTATION");
        if (sourceFilter === "FLOOR_PLAN_UPLOAD") return details.includes("FLOOR PLAN") || details.includes("BLUEPRINT");
        if (sourceFilter === "CONTACT_FORM") return details.includes("CONSULTATION") || details.includes("CONTACT");
        if (sourceFilter === "WEBSITE") return true;
        return details.includes(sourceFilter.toUpperCase());
      });
    }

    if (search) {
      leads = leads.filter(
        (l) =>
          l.name.toLowerCase().includes(search) ||
          l.email.toLowerCase().includes(search) ||
          (l.phone && l.phone.toLowerCase().includes(search)) ||
          (l.location && l.location.toLowerCase().includes(search)) ||
          (l.project_type && l.project_type.toLowerCase().includes(search)) ||
          (l.enquiry_details && l.enquiry_details.toLowerCase().includes(search))
      );
    }

    return NextResponse.json({
      success: true,
      count: leads.length,
      data: leads,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch leads." },
      { status: 500 }
    );
  }
}
