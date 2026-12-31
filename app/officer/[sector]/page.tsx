import type { Metadata } from "next";
import Link from "next/link";
import { SquarePen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireOfficerPage } from "@/lib/guards";
import { getSectorConfig } from "@/lib/sectors";
import { SectorTile } from "@/components/SectorTile";
import { UpdateRow } from "@/components/UpdateRow";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/Pager";
import { PAGE_SIZE, pageCount, parsePage } from "@/lib/paging";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "My updates" };

const GROUPS = [
  { title: "Needs your correction", status: "needs_correction" },
  { title: "Waiting for review", status: "pending" },
  { title: "Published", status: "approved" },
  { title: "Rejected", status: "rejected" },
];

export default async function OfficerDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ sector: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { sector } = await params;
  const { page: rawPage } = await searchParams;
  const user = await requireOfficerPage(sector);

  const sectorConfig = getSectorConfig(sector);
  const mine = { sector: { key: sector }, submittedById: user.id };
  const counted = await prisma.update.groupBy({ by: ["status"], where: mine, _count: { _all: true } });
  const countOf = (status: string) => counted.find((c) => c.status === status)?._count._all ?? 0;
  const total = GROUPS.reduce((n, g) => n + countOf(g.status), 0);

  // The groups run in order, so one page may cover the end of one group and the start of the next
  const pages = pageCount(total);
  const page = Math.min(parsePage(rawPage), pages);
  let skip = (page - 1) * PAGE_SIZE;
  let room = PAGE_SIZE;
  const groups = [];
  for (const g of GROUPS) {
    const inGroup = countOf(g.status);
    if (room <= 0) break;
    if (skip >= inGroup) {
      skip -= inGroup;
      continue;
    }
    const items = await prisma.update.findMany({
      where: { ...mine, status: g.status },
      orderBy: [{ submittedAt: "desc" }, { id: "asc" }],
      skip,
      take: room,
      include: { sector: true },
    });
    groups.push({ ...g, items, count: inGroup });
    room -= items.length;
    skip = 0;
  }

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <SectorTile sector={sector} size="lg" />
          <h1 className="page-title">{sectorConfig?.name} updates</h1>
        </div>
        <Button asChild className="max-sm:w-full">
          <Link href={`/officer/${sector}/submit`}>
            <SquarePen aria-hidden className="size-5" />
            Send an update
          </Link>
        </Button>
      </div>

      {total === 0 && (
        <div className="mt-12">
          <h2 className="text-2xl">Nothing sent yet</h2>
          <p className="mt-2 max-w-prose text-lg">
            Send your first update. The district administrator checks it, then it goes on the public site.
          </p>
        </div>
      )}

      {groups.map((g) => {
        const urgent = g.status === "needs_correction";
        return (
          <section key={g.status} className={urgent ? "mt-8 rounded-md bg-correction-tint px-4 pb-1 pt-5 sm:px-6" : "mt-10"}>
            <h2 className="flex items-baseline gap-2 text-xl">
              {g.title}
              <span className="font-normal tabular-nums text-muted">{g.count}</span>
            </h2>
            <ul className="mt-1 divide-y divide-ink/10">
              {g.items.map((u) => (
                <UpdateRow
                  key={u.id}
                  update={u}
                  href={`/officer/${sector}/update/${u.id}`}
                  showStatus={false}
                  showSector={false}
                >
                  {(urgent || g.status === "rejected") && u.reviewComment && (
                    <span className="mt-2 block max-w-[68ch] text-ink">
                      <span className="font-semibold">Administrator:</span> {u.reviewComment}
                    </span>
                  )}
                </UpdateRow>
              ))}
            </ul>
          </section>
        );
      })}

      <Pager path={`/officer/${sector}`} params={{}} page={page} pages={pages} />
    </div>
  );
}
