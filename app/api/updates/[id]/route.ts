import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { parseUpdateInput } from "@/lib/validation";

/**
 * PATCH /api/updates/:id
 * An officer corrects their own update after the administrator returned it.
 * It goes back to "pending"; the review comment stays so the reviewer can see what was asked.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "officer") {
    return NextResponse.json({ error: "Your session has ended. Sign in again." }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = parseUpdateInput(body, user.sector ?? "");
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const { title, description, location, priority, sectorFields } = parsed.data;

  // Ownership and status are part of the write, so a reviewed update can't be changed
  const { count } = await prisma.update.updateMany({
    where: { id, submittedById: user.id, status: "needs_correction", sector: { key: user.sector ?? "" } },
    data: {
      title,
      description,
      location,
      priority,
      sectorFields: JSON.stringify(sectorFields),
      status: "pending",
    },
  });
  if (count === 0) {
    return NextResponse.json({ error: "This update is not open for correction." }, { status: 404 });
  }
  return NextResponse.json({ id });
}
