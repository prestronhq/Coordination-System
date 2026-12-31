import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { ACTIVE_SECTORS } from "@/lib/sectors";
import { pageByUrgency } from "@/lib/queue";
import { PAGE_SIZE, pageCount, parsePage } from "@/lib/paging";
import { Pager } from "@/components/Pager";
import { FilterTabs } from "@/components/FilterTabs";
import { UpdateRow } from "@/components/UpdateRow";
import { requireAdminPage } from "@/lib/guards";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Review queue" };

export default async function ReviewQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string; priority?: string; page?: string }>;
}) {
  await requireAdminPage();
  const { sector = "", priority = "", page: rawPage } = await searchParams;

  const filter: Prisma.UpdateWhereInput = {
    ...(sector ? { sector: { key: sector } } : {}),
    ...(priority ? { priority } : {}),
  };
  const waitingWhere: Prisma.UpdateWhereInput = { status: "pending", ...filter };
  const RETURNED_SHOWN = 10;

  // Counts and pages come from the database, so the queue never loads every row
  const [pendingBySector, waitingCount, returnedCount] = await Promise.all([
    prisma.update.groupBy({ by: ["sectorId", "priority"], where: { status: "pending" }, _count: { _all: true } }),
    prisma.update.count({ where: waitingWhere }),
    prisma.update.count({ where: { status: "needs_correction", ...filter } }),
  ]);
  const sectorRows = await prisma.sector.findMany({ select: { id: true, key: true } });
  const keyOf = (id: string) => sectorRows.find((r) => r.id === id)?.key;
  const pendingTotal = pendingBySector.reduce((n, g) => n + g._count._all, 0);
  const pendingHigh = pendingBySector.filter((g) => g.priority === "high").reduce((n, g) => n + g._count._all, 0);
  const pendingIn = (key: string) =>
    pendingBySector.filter((g) => keyOf(g.sectorId) === key).reduce((n, g) => n + g._count._all, 0);

  const pages = pageCount(waitingCount);
  const page = Math.min(parsePage(rawPage), pages);
  const [waiting, returned] = await Promise.all([
    pageByUrgency(waitingWhere, page, PAGE_SIZE),
    prisma.update.findMany({
      where: { status: "needs_correction", ...filter },
      orderBy: [{ reviewedAt: "desc" }, { id: "asc" }],
      take: RETURNED_SHOWN,
      include: { sector: true },
    }),
  ]);

  return (
    <div>
      <h1 className="page-title">Review queue</h1>
      <p className="mt-1 text-lg">High priority first, then the ones that have waited longest.</p>

      <div className="mt-4">
        <FilterTabs
          label="Filter the queue"
          tabs={[
            { href: "/admin/review", label: "All", active: !sector && !priority, count: pendingTotal },
            {
              href: "/admin/review?priority=high",
              label: "High priority",
              active: priority === "high",
              count: pendingHigh,
            },
            ...ACTIVE_SECTORS.map((s) => ({
              href: `/admin/review?sector=${s.key}`,
              label: s.name,
              sector: s.key,
              active: sector === s.key,
              count: pendingIn(s.key),
            })),
          ]}
        />
      </div>

      {waitingCount === 0 ? (
        <div className="py-12">
          <h2 className="text-2xl">Nothing to review here</h2>
          <p className="mt-2 text-lg">
            {sector || priority ? (
              <Link href="/admin/review" className="text-link">
                Show the whole queue
              </Link>
            ) : (
              "Every update has been dealt with."
            )}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {waiting.map((u) => (
            <UpdateRow key={u.id} update={u} href={`/admin/review/${u.id}`} showStatus={false}>
              <span className="mt-1.5 line-clamp-2 max-w-[75ch]">{u.description}</span>
            </UpdateRow>
          ))}
        </ul>
      )}

      <Pager path="/admin/review" params={{ sector, priority }} page={page} pages={pages} />

      {returned.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl">Back with the officer</h2>
          <p className="mt-1 text-muted">You asked for a correction. Nothing to do until they send it again.</p>
          <ul className="mt-1 divide-y divide-line">
            {returned.map((u) => (
              <UpdateRow key={u.id} update={u} href={`/admin/review/${u.id}`} showStatus={false}>
                {u.reviewComment && (
                  <span className="mt-1.5 block max-w-[75ch]">
                    <span className="font-semibold text-ink">You asked:</span> {u.reviewComment}
                  </span>
                )}
              </UpdateRow>
            ))}
          </ul>
          {returnedCount > RETURNED_SHOWN && (
            <p className="mt-3">
              <Link href="/admin/search?status=needs_correction" className="text-link">
                See all {returnedCount} returned updates
              </Link>
            </p>
          )}
        </section>
      )}
    </div>
  );
}
