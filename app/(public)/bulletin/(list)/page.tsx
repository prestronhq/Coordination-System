import type { Metadata } from "next";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SECTORS, describeFields, getSectorConfig } from "@/lib/sectors";
import { FilterTabs } from "@/components/FilterTabs";
import { SectorTile } from "@/components/SectorTile";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/Pager";
import { formatDate } from "@/lib/utils";
import { PAGE_SIZE, pageCount, parsePage } from "@/lib/paging";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "All notices" };

export default async function PublicBulletinPage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string; q?: string; page?: string }>;
}) {
  const { sector: sectorFilter, q: rawQ, page: rawPage } = await searchParams;
  const q = rawQ?.trim();

  const matching: Prisma.UpdateWhereInput = {
    status: "approved",
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  // Counts for the tabs come from the database, so no page loads every notice
  const [grouped, sectors] = await Promise.all([
    prisma.update.groupBy({ by: ["sectorId"], where: matching, _count: { _all: true } }),
    prisma.sector.findMany({ select: { id: true, key: true } }),
  ]);
  const countByKey = new Map(
    grouped.map((g) => [sectors.find((s) => s.id === g.sectorId)?.key ?? "", g._count._all])
  );
  const allCount = grouped.reduce((sum, g) => sum + g._count._all, 0);
  const shownCount = sectorFilter ? (countByKey.get(sectorFilter) ?? 0) : allCount;

  const pages = pageCount(shownCount);
  const page = Math.min(parsePage(rawPage), pages);
  const updates = await prisma.update.findMany({
    where: { ...matching, ...(sectorFilter ? { sector: { key: sectorFilter } } : {}) },
    orderBy: [{ publishedAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { sector: true },
  });

  const href = (sector?: string) => {
    const params = new URLSearchParams();
    if (sector) params.set("sector", sector);
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/bulletin?${qs}` : "/bulletin";
  };
  const sectorName = sectorFilter ? getSectorConfig(sectorFilter)?.name : undefined;

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <h1 className="text-[2.25rem] leading-tight sm:text-[2.75rem]">
          {sectorName ? `${sectorName} notices` : "All notices"}
        </h1>
        <form role="search" className="flex w-full gap-2 sm:w-auto">
          {sectorFilter && <input type="hidden" name="sector" value={sectorFilter} />}
          <input
            name="q"
            defaultValue={q}
            aria-label="Search notices by place or topic"
            placeholder="Your sub-county, road or topic"
            className="field min-w-0 sm:w-80"
          />
          <Button type="submit" className="px-4">
            <Search aria-hidden className="size-5" />
            <span className="max-sm:sr-only">Search</span>
          </Button>
        </form>
      </div>

      <FilterTabs
        label="Filter by sector"
        tabs={[
          { href: href(), label: "All", active: !sectorFilter, count: allCount },
          ...ACTIVE_SECTORS.map((s) => ({
            href: href(s.key),
            label: s.name,
            sector: s.key,
            active: sectorFilter === s.key,
            count: countByKey.get(s.key) ?? 0,
          })),
        ]}
      />

      {q && (
        <p className="mt-5">
          {shownCount} {shownCount === 1 ? "result" : "results"} for “{q}”.{" "}
          <Link href={sectorFilter ? `/bulletin?sector=${sectorFilter}` : "/bulletin"} className="text-link">
            Clear search
          </Link>
        </p>
      )}

      {updates.length === 0 ? (
        <div className="py-16">
          <h2 className="text-2xl">Nothing found</h2>
          <p className="mt-2 text-lg">
            Try a nearby town or sub-county, or{" "}
            <Link href="/bulletin" className="text-link">
              see all notices
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {updates.map((u) => (
            <li key={u.id}>
              <Link
                href={`/bulletin/${u.id}`}
                className="group grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 py-7 sm:gap-x-6 lg:grid-cols-[auto_minmax(0,1fr)_15rem]"
              >
                <SectorTile sector={u.sector.key} size="lg" className="max-sm:size-10 max-sm:[&>svg]:size-5.5" />
                <div>
                  <h2 className="text-xl leading-snug group-hover:text-blue sm:text-2xl">{u.title}</h2>
                  <p className="mt-1 text-muted">{u.location}</p>
                  <p className="mt-2 line-clamp-2 max-w-[68ch]">{u.description}</p>
                </div>
                <div className="col-start-2 mt-3 text-sm lg:col-start-3 lg:mt-1">
                  <p className="text-muted">{formatDate(u.publishedAt)}</p>
                  {describeFields(u.sector.key, u.sectorFields, { publicOnly: true })
                    .slice(0, 1)
                    .map((f) => (
                      <p key={f.key} className="font-semibold text-ink">
                        {f.value}
                      </p>
                    ))}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pager path="/bulletin" params={{ sector: sectorFilter, q }} page={page} pages={pages} />
    </div>
  );
}
