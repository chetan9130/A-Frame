import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createBombShelterLead } from "@/lib/leadsStore";
import { throttlePublicWrite, bodyTooLarge } from "@/lib/publicRateLimit";

export const dynamic = "force-dynamic";

const consultationSchema = z
  .object({
    fullName: z.string().min(2).max(120).optional(),
    name: z.string().min(2).max(120).optional(),
    email: z.string().email("Valid email address is required").max(254),
    phone: z.string().min(7, "Valid phone number is required").max(40),
    interest: z.string().min(1).max(120).optional(),
    projectType: z.string().min(1).max(120).optional(),
    project_type: z.string().min(1).max(120).optional(),
    modelSlug: z.string().min(1).max(120).optional(),
    location: z.string().max(200).optional(),
    state: z.string().max(100).optional(),
    zip: z.string().max(20).optional(),
    zipCode: z.string().max(20).optional(),
    timeline: z.string().max(120).optional(),
    budget: z.string().max(80).optional(),
    notes: z.string().max(5000).optional(),
    message: z.string().max(5000).optional(),
    enquiry_details: z.string().max(5000).optional(),
  })
  .refine((data) => Boolean(data.fullName || data.name), {
    message: "Full name is required (at least 2 characters)",
    path: ["fullName"],
  })
  .refine((data) => Boolean(data.interest || data.projectType || data.project_type || data.modelSlug), {
    message: "Please select an interest category",
    path: ["interest"],
  });

export async function POST(request: NextRequest) {
  try {
    const blocked = throttlePublicWrite(request, "consultation") || bodyTooLarge(request);
    if (blocked) return blocked;
    const rawBody = await request.json();
    const validated = consultationSchema.parse(rawBody);

    const customerName = (validated.fullName || validated.name || "").trim();
    const selectedInterest = (
      validated.interest ||
      validated.projectType ||
      validated.project_type ||
      validated.modelSlug ||
      "Modular Homes"
    ).trim();
    const location = validated.location || validated.state || null;
    const rawNotes = validated.notes || validated.message || "";

    const detailParts = [
      `[Amish Built Cabins Consultation] Selected Interest: ${selectedInterest}`,
      `Customer Phone: ${validated.phone}`,
      location ? `Location: ${location}` : null,
      validated.timeline ? `Timeline: ${validated.timeline}` : null,
      validated.budget ? `Budget: ${validated.budget}` : null,
      rawNotes ? `Notes: ${rawNotes}` : null,
    ].filter(Boolean);

    // Save directly to BombShelter's isolated leads storage (Supabase + local)
    const lead = await createBombShelterLead({
      name: customerName,
      email: validated.email,
      phone: validated.phone,
      location,
      zip: validated.zip || validated.zipCode || null,
      project_type: selectedInterest,
      budget: validated.budget || null,
      enquiry_details: validated.enquiry_details || detailParts.join(" | "),
      notes: rawNotes || "Inquiry received via Amish Built Cabins consultation form.",
      status: "NEW",
    });

    return NextResponse.json({
      success: true,
      leadId: lead.id,
      data: lead,
      message: "Your consultation request has been securely recorded. Our defense specialists will contact you shortly.",
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: "Please check your form fields and try again.",
          errors: error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: "Failed to process consultation.",
        message: "Failed to process consultation.",
      },
      { status: 500 }
    );
  }
}
