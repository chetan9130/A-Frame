import { NextRequest, NextResponse } from "next/server";
import { requireBombShelterAdminRole } from "@/lib/auth";
import { getBombShelterQuotations } from "@/lib/quotationsStore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SALES"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const search = searchParams.get("search")?.toLowerCase();

    let quotations = await getBombShelterQuotations();

    if (status && status !== "ALL") {
      quotations = quotations.filter((q) => {
        if (status === "PENDING") return q.status === "PENDING" || q.status === "SUBMITTED" || q.status === "DRAFT";
        if (status === "ACCEPTED") return q.status === "ACCEPTED" || q.status === "APPROVED";
        if (status === "DECLINED") return q.status === "DECLINED" || q.status === "REJECTED";
        return q.status === status;
      });
    }

    if (search) {
      quotations = quotations.filter(
        (q) =>
          q.customer_name.toLowerCase().includes(search) ||
          q.customer_email.toLowerCase().includes(search) ||
          q.model_name.toLowerCase().includes(search) ||
          (q.customer_phone && q.customer_phone.toLowerCase().includes(search))
      );
    }

    return NextResponse.json({
      success: true,
      count: quotations.length,
      data: quotations,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch quotations." },
      { status: 500 }
    );
  }
}
