import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// High first, then medium (and anything unrecognised), then low. Same order as byUrgency().
const TIERS: Prisma.UpdateWhereInput[] = [
  { priority: "high" },
  { priority: { notIn: ["high", "low"] } },
  { priority: "low" },
];

/** One page of updates, high priority first and then longest-waiting, read straight from the database. */
export async function pageByUrgency(where: Prisma.UpdateWhereInput, page: number, size: number) {
  let skip = (page - 1) * size;
  const rows = [];
  for (const tier of TIERS) {
    if (rows.length >= size) break;
    const tierWhere: Prisma.UpdateWhereInput = { AND: [where, tier] };
    const inTier = await prisma.update.count({ where: tierWhere });
    if (skip >= inTier) {
      skip -= inTier;
      continue;
    }
    rows.push(
      ...(await prisma.update.findMany({
        where: tierWhere,
        orderBy: [{ submittedAt: "asc" }, { id: "asc" }],
        skip,
        take: size - rows.length,
        include: { sector: true },
      }))
    );
    skip = 0;
  }
  return rows;
}
