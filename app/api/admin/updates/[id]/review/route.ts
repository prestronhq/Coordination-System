import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { LIMITS } from "@/lib/validation";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Your session has ended. Sign in again." }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json().catch(() => null);
  const action = body?.action;
  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";

  if (!["approve", "reject", "needs_correction"].includes(action)) {
    return NextResponse.json({ error: "Choose publish, ask for a correction, or reject." }, { status: 400 });
  }
  if ((action === "reject" || action === "needs_correction") && !comment) {
    return NextResponse.json({ error: "Tell the officer why first." }, { status: 400 });
  }
  if (comment.length > LIMITS.comment) {
    return NextResponse.json(
      { error: `Shorten your note to ${LIMITS.comment} characters or fewer.` },
      { status: 400 }
    );
  }

  const now = new Date();
  const statusMap: Record<string, string> = {
    approve: "approved",
    reject: "rejected",
    needs_correction: "needs_correction",
  };

  // The status check is part of the write: published and rejected updates are closed
  const { count } = await prisma.update.updateMany({
    where: { id, status: { in: ["pending", "needs_correction"] } },
    data: {
      status: statusMap[action],
      reviewedById: user.id,
      reviewedAt: now,
      reviewComment: comment || null,
      publishedAt: action === "approve" ? now : undefined,
    },
  });
  if (count === 0) {
    const exists = await prisma.update.findUnique({ where: { id }, select: { id: true } });
    return exists
      ? NextResponse.json({ error: "This update has already been decided and can't be changed." }, { status: 409 })
      : NextResponse.json({ error: "This update no longer exists." }, { status: 404 });
  }

  return NextResponse.json({ id, status: statusMap[action] });
}
