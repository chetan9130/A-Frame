import { NextRequest, NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/customerAuth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const user = await getCustomerSession(request);
    if (!user) {
      // Guest sessions are expected on the public storefront. This endpoint is
      // a session probe, so represent that state without a failed HTTP request.
      return NextResponse.json({ success: true, authenticated: false, user: null });
    }

    return NextResponse.json({
      success: true,
      authenticated: true,
      user,
      customer: user,
    });
  } catch (err: any) {
    console.error("Customer me error:", err);
    return NextResponse.json(
      { success: false, message: "Error fetching session." },
      { status: 500 }
    );
  }
}

