import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBombShelterQuotation, getBombShelterQuotations } from "@/lib/quotationsStore";
import { createBombShelterLead } from "@/lib/leadsStore";
import { getCustomerSession } from "@/lib/customerAuth";
import { throttlePublicWrite, bodyTooLarge } from "@/lib/publicRateLimit";

export const dynamic = "force-dynamic";

const quotationSchema = z.object({
  customer_name: z.string().trim().min(2, "Name is required").max(120),
  customer_email: z.string().trim().email("Valid email is required").max(254),
  customer_phone: z.string().max(40).optional(),
  model_name: z.string().trim().min(1, "Bunker model name is required").max(200),
  category: z.string().max(120).optional(),
  sq_ft: z.number().positive().max(1_000_000).optional(),
  // NOTE: this is the customer-side estimate only. Binding pricing is set by staff in the CRM.
  estimated_amount: z
    .number()
    .nonnegative("Estimated amount must be non-negative")
    .max(100_000_000),
  specifications: z
    .record(z.any())
    .refine((v) => JSON.stringify(v).length <= 10_000, "Specifications payload is too large")
    .optional(),
  notes: z.string().max(5000).optional(),
  source: z.string().max(120).optional(),
});

export async function GET(request: NextRequest) {
  try {
    // Only the signed-in customer's own quotations are ever returned. A client-supplied
    // ?email= is deliberately ignored (it previously allowed reading anyone's quotes).
    const sessionUser = await getCustomerSession(request);
    const targetEmail = sessionUser?.email?.toLowerCase();
    if (!targetEmail) {
      return NextResponse.json({ success: true, data: [], quotations: [], count: 0 });
    }
    const allQuotes = await getBombShelterQuotations();
    // Strip staff-only fields before returning to a customer.
    const filtered = allQuotes
      .filter((q) => (q.customer_email || "").toLowerCase() === targetEmail)
      .map((q) => {
        const { internal_notes, assigned_to, quote_history, ...publicQuote } = q as any;
        return publicQuote;
      });
    return NextResponse.json({
      success: true,
      data: filtered,
      quotations: filtered,
      count: filtered.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Failed to fetch quotations." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const blocked = throttlePublicWrite(request, "quotations") || bodyTooLarge(request);
    if (blocked) return blocked;
    const rawBody = await request.json();
    const validated = quotationSchema.parse(rawBody);

    // 1. Create quotation record
    const quotation = await createBombShelterQuotation(validated);

    // 2. Also record lead entry
    await createBombShelterLead({
      name: validated.customer_name,
      email: validated.customer_email,
      phone: validated.customer_phone,
      project_type: `${validated.model_name} Quotation`,
      budget: `$${validated.estimated_amount.toLocaleString("en-US")}`,
      enquiry_details: `Quotation request for ${validated.model_name}${validated.sq_ft ? ` (${validated.sq_ft} sq ft)` : ""}. Estimated: $${validated.estimated_amount.toLocaleString("en-US")}`,
      notes: validated.notes || "Generated via BombShelters.com quote calculator.",
      status: "NEW",
    });

    return NextResponse.json({
      success: true,
      data: quotation,
      message: "Quotation request successfully submitted. A defense architect will prepare formal blueprints.",
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to submit quotation." },
      { status: 500 }
    );
  }
}

