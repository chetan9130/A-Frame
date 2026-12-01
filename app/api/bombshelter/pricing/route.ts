import { NextRequest, NextResponse } from "next/server";
import {
  getBombShelterPricingRules,
  calculateDeterministicQuote,
} from "@/lib/pricingEngine";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rules = await getBombShelterPricingRules(true);
    return NextResponse.json({
      success: true,
      count: rules.length,
      data: rules,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to load pricing rules." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rules = await getBombShelterPricingRules(true);
    const result = calculateDeterministicQuote(body.input || body, rules);
    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to calculate quote." },
      { status: 400 }
    );
  }
}

