import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { parseUpdateInput } from "@/lib/validation";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "officer") {
    return NextResponse.json({ error: "Your session has ended. Sign in again." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const sectorKey = body?.sectorKey;

  if (sectorKey !== user.sector) {
    return NextResponse.json({ error: "You can only send updates for your own sector." }, { status: 403 });
  }

  const parsed = parseUpdateInput(body, sectorKey);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }
  const { title, description, location, priority, sectorFields } = parsed.data;

  const sector = await prisma.sector.findUnique({ where: { key: sectorKey } });
  if (!sector) {
    return NextResponse.json({ error: "Sector not found" }, { status: 404 });
  }

  const update = await prisma.update.create({
    data: {
      sectorId: sector.id,
      title,
      description,
      location,
      priority,
      status: "pending",
      sectorFields: JSON.stringify(sectorFields),
      attachments: "[]",
      submittedById: user.id,
    },
  });

  return NextResponse.json(update, { status: 201 });
}

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const sectorKey = searchParams.get("sector");
  const status = searchParams.get("status");

  if (user.role === "officer") {
    // Officers can only see their own sector's updates
    const updates = await prisma.update.findMany({
      where: {
        submittedById: user.id,
        ...(status ? { status } : {}),
      },
      orderBy: { submittedAt: "desc" },
      include: { sector: true },
    });
    return NextResponse.json(updates);
  }

  if (user.role === "admin") {
    const updates = await prisma.update.findMany({
      where: {
        ...(sectorKey ? { sector: { key: sectorKey } } : {}),
        ...(status ? { status } : {}),
      },
      orderBy: { submittedAt: "desc" },
      include: { sector: true },
    });
    return NextResponse.json(updates);
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
