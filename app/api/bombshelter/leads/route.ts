import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBombShelterLead } from "@/lib/leadsStore";
import { throttlePublicWrite, bodyTooLarge } from "@/lib/publicRateLimit";

const leadSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(254),
  phone: z.string().max(40).optional(),
  location: z.string().max(200).optional(),
  zip: z.string().max(20).optional(),
  project_type: z.string().max(120).optional(),
  budget: z.string().max(80).optional(),
  enquiry_details: z.string().max(5000).optional(),
  message: z.string().max(5000).optional(),
  source: z.string().max(120).optional(),
  notes: z.string().max(5000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const blocked = throttlePublicWrite(request, "leads") || bodyTooLarge(request);
    if (blocked) return blocked;
    const rawBody = await request.json();
    const validated = leadSchema.parse(rawBody);

    const lead = await createBombShelterLead({
      ...validated,
      enquiry_details: validated.enquiry_details || validated.message,
    });

    return NextResponse.json({
      success: true,
      data: lead,
      message: "Lead successfully captured.",
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to submit lead." },
      { status: 500 }
    );
  }
}

