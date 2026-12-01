import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireBombShelterAdminRole } from "@/lib/auth";
import {
  updateBombShelterLead,
  deleteBombShelterLead,
  getBombShelterLeads,
} from "@/lib/leadsStore";

export const dynamic = "force-dynamic";

// Strict whitelist update schema — rejects unknown/protected fields (id, source, email, etc.)
const leadUpdateSchema = z
  .object({
    status: z
      .enum(["NEW", "CONTACTED", "QUALIFIED", "QUOTE_SENT", "FOLLOW_UP", "WON", "LOST"])
      .optional(),
    notes: z.string().max(4000).nullable().optional(),
    note: z.string().max(4000).nullable().optional(),
    phone: z.string().max(30).nullable().optional(),
    location: z.string().max(120).nullable().optional(),
    zip: z.string().max(20).nullable().optional(),
    project_type: z.string().max(100).nullable().optional(),
    budget: z.string().max(50).nullable().optional(),
    enquiry_details: z.string().max(3000).nullable().optional(),
    assignedTo: z.string().max(120).nullable().optional(),
    assigned_to: z.string().max(120).nullable().optional(),
    followUpDate: z.string().max(60).nullable().optional(),
    follow_up_date: z.string().max(60).nullable().optional(),
    leadHistory: z.array(z.record(z.any())).optional(),
    lead_history: z.array(z.record(z.any())).optional(),
  })
  .strict();

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireBombShelterAdminRole(["SALES"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const id = params.id;
    const body = await request.json();

    // Validate with strict whitelist schema to prevent mass assignment
    const validated = leadUpdateSchema.parse(body);
    if (validated.note !== undefined && validated.notes === undefined) {
      validated.notes = validated.note;
    }
    delete (validated as any).note;

    // Verify lead exists and belongs strictly to BombShelters.com before updating
    const allLeads = await getBombShelterLeads();
    const existing = allLeads.find((l) => l.id === id);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Lead not found in BombShelter records." },
        { status: 404 }
      );
    }

    const updated = await updateBombShelterLead(id, validated);

    return NextResponse.json({
      success: true,
      data: updated,
      message: "Lead status updated.",
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: "Validation error. Mass assignment or unauthorized fields detected.",
            details: error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, message: error?.message || "Failed to update lead." },
      { status: 500 }
    );
  }
}

export { PUT as PATCH };

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await requireBombShelterAdminRole(["SALES"]);
  if (auth instanceof NextResponse) return auth;

  try {
    const id = params.id;

    // Verify lead exists and belongs strictly to BombShelters.com before deleting
    const allLeads = await getBombShelterLeads();
    const existing = allLeads.find((l) => l.id === id);

    if (!existing) {
      return NextResponse.json(
        { success: false, message: "Lead not found in BombShelter records." },
        { status: 404 }
      );
    }

    await deleteBombShelterLead(id);

    return NextResponse.json({
      success: true,
      message: "Lead record removed.",
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to delete lead." },
      { status: 500 }
    );
  }
}
