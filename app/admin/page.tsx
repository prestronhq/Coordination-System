import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SECTORS, byUrgency, FUTURE_SECTORS } from "@/lib/sectors";
import { SectorTile } from "@/components/SectorTile";
import { Status } from "@/components/Status";
import { UpdateRow } from "@/components/UpdateRow";
import { Button } from "@/components/ui/button";
import { formatDate, timeAgo } from "@/lib/utils";
import { DemoScenarioButton } from "./DemoScenarioButton";
import { requireAdminPage } from "@/lib/guards";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Overview" };

async function getOverview() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [pending, publishedThisMonth, reviewed, byStatus, sectors] = await Promise.all([
    prisma.update.findMany({ where: { status: "pending" }, include: { sector: true } }),
    prisma.update.count({ where: { status: "approved", publishedAt: { gte: startOfMonth } } }),
    prisma.update.findMany({
      where: { reviewedAt: { not: null }, status: { not: "pending" } },
      orderBy: { reviewedAt: "desc" },
      take: 5,
      include: { sector: true },
    }),
    prisma.update.groupBy({ by: ["sectorId", "status"], _count: { id: true } }),
    prisma.sector.findMany(),
  ]);

  const count = (sectorKey: string, status: string) => {
    const id = sectors.find((s) => s.key === sectorKey)?.id;
    return byStatus.find((c) => c.sectorId === id && c.status === status)?._count.id ?? 0;
  };
  const table = ACTIVE_SECTORS.map((s) => ({
    key: s.key,
    name: s.name,
    pending: count(s.key, "pending"),
    correction: count(s.key, "needs_correction"),
    published: count(s.key, "approved"),
  }));

  return { pending: pending.sort(byUrgency), publishedThisMonth, reviewed, table };
}

export default async function AdminDashboard() {
  await requireAdminPage();
  const { pending, publishedThisMonth, reviewed, table } = await getOverview();
  const high = pending.filter((u) => u.priority === "high").length;
  const oldest = pending.reduce<Date | null>((d, u) => (!d || u.submittedAt < d ? u.submittedAt : d), null);
  const withOfficers = table.reduce((n, r) => n + r.correction, 0);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="page-title">Overview</h1>
        <DemoScenarioButton />
      </div>

      <section className="on-blue mt-6 grid gap-x-10 gap-y-6 rounded-md bg-blue px-5 py-6 text-white sm:px-8 sm:py-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div>
          <p className="text-[1.75rem] font-bold leading-tight sm:text-[2.25rem]">
            {pending.length === 0
              ? "Nothing is waiting for you"
              : `${pending.length} ${pending.length === 1 ? "update is" : "updates are"} waiting for your decision`}
          </p>
          <p className="mt-2 text-lg text-white/90">
            {pending.length > 0 && oldest
              ? `${high} high priority. The oldest was sent ${timeAgo(oldest)}.`
              : "New updates from officers will show here."}
          </p>
        </div>
        {pending.length > 0 && (
          <Button asChild size="lg" className="bg-white text-blue-deep hover:bg-blue-tint">
            <Link href={`/admin/review/${pending[0].id}`}>Review the first one</Link>
          </Button>
        )}
        <dl className="flex flex-wrap gap-x-10 gap-y-3 border-t border-white/30 pt-5 md:col-span-2">
          {[
            ["Back with officers for correction", withOfficers],
            ["Published this month", publishedThisMonth],
            ["Published in total", table.reduce((n, r) => n + r.published, 0)],
          ].map(([label, n]) => (
            <div key={label} className="flex items-baseline gap-2">
              <dd className="text-xl font-bold tabular-nums">{n}</dd>
              <dt className="text-white/90">{label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-10 grid gap-x-14 gap-y-12 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <section>
          <h2 className="text-xl">Next to review</h2>
          {pending.length === 0 ? (
            <p className="mt-3">The queue is clear.</p>
          ) : (
            <>
              <ul className="mt-1 divide-y divide-line">
                {pending.slice(0, 5).map((u) => (
                  <UpdateRow key={u.id} update={u} href={`/admin/review/${u.id}`} showStatus={false} />
                ))}
              </ul>
              <Link href="/admin/review" className="text-link mt-3 inline-flex min-h-11 items-center gap-1.5 py-2">
                Open the review queue <ArrowRight aria-hidden className="size-4" />
              </Link>
            </>
          )}
        </section>

        <div className="space-y-12">
          <section>
            <h2 className="text-xl">By sector</h2>
            <table className="mt-3 w-full tabular-nums">
              <thead>
                <tr className="border-b border-line-strong text-right text-sm text-muted">
                  <th className="py-2 text-left font-normal">Sector</th>
                  <th className="py-2 pl-2 font-normal">Waiting</th>
                  <th className="py-2 pl-2 font-normal">Published</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {table.map((r) => (
                  <tr key={r.key} className="text-right">
                    <th className="py-1 text-left">
                      <Link
                        href={`/admin/search?sector=${r.key}`}
                        className="flex min-h-11 items-center gap-3 py-1.5 font-semibold text-ink hover:text-blue"
                      >
                        <SectorTile sector={r.key} size="sm" />
                        {r.name}
                      </Link>
                    </th>
                    <td className={r.pending ? "font-bold text-ink" : "text-muted"}>{r.pending}</td>
                    <td className="text-ink">{r.published}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 text-sm text-muted">
              Planned next: {FUTURE_SECTORS.slice(0, 4).map((s) => s.name).join(", ")} and{" "}
              {FUTURE_SECTORS.length - 4} more.
            </p>
          </section>

          {reviewed.length > 0 && (
            <section>
              <h2 className="text-xl">Your last decisions</h2>
              <ul className="mt-1 divide-y divide-line">
                {reviewed.map((u) => (
                  <li key={u.id}>
                    <Link href={`/admin/review/${u.id}`} className="group block py-3">
                      <span className="block font-semibold leading-snug text-ink group-hover:text-blue">{u.title}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                        <Status status={u.status} />
                        {formatDate(u.reviewedAt)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
