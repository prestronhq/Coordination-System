import type { Metadata } from "next";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SECTORS, STATUS_LABELS } from "@/lib/sectors";
import { UpdateRow } from "@/components/UpdateRow";
import { Button } from "@/components/ui/button";
import { Pager } from "@/components/Pager";
import { PAGE_SIZE, pageCount, parsePage } from "@/lib/paging";
import { requireAdminPage } from "@/lib/guards";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "All updates" };

export default async function AdminSearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sector?: string; status?: string; page?: string }>;
}) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const sector = sp.sector ?? "";
  const status = sp.status ?? "";
  const filtered = !!(q || sector || status);
  const rawPage = sp.page;

  const where: Prisma.UpdateWhereInput = {
    ...(sector ? { sector: { key: sector } } : {}),
    ...(status ? { status } : {}),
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

  const total = await prisma.update.count({ where });
  const pages = pageCount(total);
  const page = Math.min(parsePage(rawPage), pages);
  const updates = await prisma.update.findMany({
    where,
    orderBy: [{ submittedAt: "desc" }, { id: "asc" }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { sector: true },
  });

  return (
    <div>
      <h1 className="page-title">All updates</h1>

      {/* key: the fields follow the address when a filter is cleared or linked to */}
      <form
        key={`${q}|${sector}|${status}`}
        role="search"
        className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_13rem_auto]"
      >
        <input
          name="q"
          defaultValue={q}
          aria-label="Search updates"
          placeholder="Word, place or road"
          className="field sm:max-lg:col-span-2"
        />
        <select name="sector" defaultValue={sector} aria-label="Sector" className="field">
          <option value="">All sectors</option>
          {ACTIVE_SECTORS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.name}
            </option>
          ))}
        </select>
        <select name="status" defaultValue={status} aria-label="Status" className="field">
          <option value="">Any status</option>
          {Object.entries(STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <Button type="submit" className="sm:max-lg:col-span-2">
          <Search aria-hidden className="size-5" />
          Search
        </Button>
      </form>

      <p className="mt-6 text-muted">
        {total} {total === 1 ? "update" : "updates"}
        {filtered && (
          <>
            {" "}
            <Link href="/admin/search" className="text-link ml-2">
              Clear filters
            </Link>
          </>
        )}
      </p>

      {updates.length === 0 ? (
        <div className="py-10">
          <h2 className="text-2xl">Nothing found</h2>
          <p className="mt-2 text-lg">Try fewer words, or another sector or status.</p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-line border-t border-line">
          {updates.map((u) => (
            <UpdateRow key={u.id} update={u} href={`/admin/review/${u.id}`} />
          ))}
        </ul>
      )}

      <Pager path="/admin/search" params={{ q, sector, status }} page={page} pages={pages} />
    </div>
  );
}
