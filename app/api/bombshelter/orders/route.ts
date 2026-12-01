import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBombShelterLead } from "@/lib/leadsStore";
import { throttlePublicWrite, bodyTooLarge } from "@/lib/publicRateLimit";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// Public "order request" endpoint. There is no payment integration: this only records a LEAD
// so the team can follow up. It never creates a PAID/COMPLETED order.
const orderRequestSchema = z.object({
  customer_name: z.string().trim().min(1, "Name is required").max(120),
  customer_email: z.string().trim().email("Valid email is required").max(254),
  customer_phone: z.string().trim().max(40).optional(),
  delivery_zip: z.string().trim().max(60).optional(),
  product_name: z.string().trim().min(1).max(200),
  plan_slug: z.string().trim().max(200).optional(),
  total_amount: z.number().positive().max(10_000_000),
});

export async function POST(request: NextRequest) {
  try {
    const blocked = throttlePublicWrite(request, "orders") || bodyTooLarge(request);
    if (blocked) return blocked;

    const raw = await request.json();
    const v = orderRequestSchema.parse(raw);

    const details = [
      "[Floor Plan Kit Order Request - NO PAYMENT TAKEN]",
      `Plan: ${v.product_name}${v.plan_slug ? ` (${v.plan_slug})` : ""}`,
      `Listed price: $${v.total_amount}`,
      `Email: ${v.customer_email}`,
      v.customer_phone ? `Phone: ${v.customer_phone}` : null,
      v.delivery_zip ? `Delivery zip: ${v.delivery_zip}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    const lead = await createBombShelterLead({
      name: v.customer_name,
      email: v.customer_email,
      phone: v.customer_phone || null,
      zip: v.delivery_zip || null,
      project_type: "Floor Plan Kit Order Request",
      enquiry_details: details,
      status: "NEW",
    });

    // Also record a PENDING order inquiry in the orders table so it is visible in Admin -> Orders
    let orderId = lead.id;
    try {
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;
      const { data: orderRow } = await supabaseAdmin
        .from("orders")
        .insert([
          {
            order_number: orderNumber,
            customer_name: v.customer_name,
            customer_email: v.customer_email,
            customer_phone: v.customer_phone || null,
            customer_zip: v.delivery_zip || null,
            total_amount: v.total_amount,
            payment_status: "PENDING",
            order_status: "PROCESSING",
            items: [
              {
                id: `item-${Date.now()}`,
                title: v.product_name,
                floor_plan_id: v.plan_slug || "",
                unit_price: v.total_amount,
                total_price: v.total_amount,
              },
            ],
            attribution: {
              source: "Amish Built Cabins",
              lead_id: lead.id,
              plan_slug: v.plan_slug || "",
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select("*")
        .maybeSingle();
      if (orderRow?.id) {
        orderId = orderRow.id;
      }
    } catch {}

    return NextResponse.json({ success: true, reference: lead.id, orderId });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your details and try again.",
          errors: error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to submit your request." },
      { status: 500 }
    );
  }
}
