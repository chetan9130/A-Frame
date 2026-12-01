import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  getBombShelterFaqs,
  saveBombShelterFaq,
  deleteBombShelterFaq,
  BombShelterFaq,
} from "@/lib/faqsStore";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    let faqs = await getBombShelterFaqs(false, true);
    if (category && category !== "ALL" && category !== "All Categories") {
      faqs = faqs.filter((f) => (f.category || "General").toLowerCase() === category.toLowerCase());
    }
    return NextResponse.json({ success: true, data: faqs });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to fetch FAQs." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await request.json();
    const newFaq: BombShelterFaq = {
      id: body.id || randomUUID(),
      question: body.question || "",
      answer: body.answer || "",
      category: body.category || "General",
      status: body.status || "PUBLISHED",
      display_order: Number(body.displayOrder ?? body.display_order ?? 1),
      created_at: new Date().toISOString(),
    };

    const saved = await saveBombShelterFaq(newFaq);
    return NextResponse.json({ success: true, data: saved });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to create FAQ." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await requireBombShelterAdminRole(["SUPER_ADMIN", "CONTENT_ADMIN", "BOMBSHELTERS_ADMIN"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "FAQ ID required." }, { status: 400 });
    }
    await deleteBombShelterFaq(id);
    return NextResponse.json({ success: true, message: "FAQ deleted." });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to delete FAQ." },
      { status: 500 }
    );
  }
}

