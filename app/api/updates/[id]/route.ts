import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

/**
 * PATCH /api/updates/:id
 * An officer corrects their own update after the administrator returned it.
 * It goes back to "pending"; the review comment stays so the reviewer can see what was asked.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || user.role !== "officer") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { title, description, location, priority, sectorFields } = await request.json();
  if (!title?.trim() || !description?.trim() || !location?.trim()) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Ownership and status are part of the write, so a reviewed update can't be changed
  const { count } = await prisma.update.updateMany({
    where: { id, submittedById: user.id, status: "needs_correction" },
    data: {
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
      sectorFields: JSON.stringify(sectorFields ?? {}),
      status: "pending",
    },
  });
  if (count === 0) {
    return NextResponse.json({ error: "This update is not open for correction." }, { status: 404 });
  }
  return NextResponse.json({ id });
}
