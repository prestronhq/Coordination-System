import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SECTORS } from "@/lib/sectors";
import { FilterTabs } from "@/components/FilterTabs";
import { SectorTile } from "@/components/SectorTile";
import { ReportExporter } from "./ReportExporter";
import { requireAdminPage } from "@/lib/guards";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Reports" };

type Period = "monthly" | "quarterly" | "annual";

function getPeriodRange(period: Period, date: Date): { start: Date; end: Date; label: string } {
  const y = date.getFullYear();
  const m = date.getMonth();

  if (period === "annual") {
    return {
      start: new Date(y, 0, 1),
      end: new Date(y, 11, 31, 23, 59, 59),
      label: `${y}`,
    };
  }
  if (period === "quarterly") {
    const q = Math.floor(m / 3);
    return {
      start: new Date(y, q * 3, 1),
      end: new Date(y, q * 3 + 3, 0, 23, 59, 59),
      label: `Q${q + 1} ${y}`,
    };
  }
  return {
    start: new Date(y, m, 1),
    end: new Date(y, m + 1, 0, 23, 59, 59),
    label: new Date(y, m, 1).toLocaleDateString("en-UG", { month: "long", year: "numeric" }),
  };
}

async function getReportData(period: Period) {
  const range = getPeriodRange(period, new Date());

  const updates = await prisma.update.findMany({
    where: {
      submittedAt: { gte: range.start, lte: range.end },
    },
    include: { sector: true },
  });

  // Aggregate by sector
  const sectorStats: Record<
    string,
    {
      sectorKey: string;
      sectorName: string;
      total: number;
      pending: number;
      approved: number;
      rejected: number;
      needs_correction: number;
      avgApprovalHours: number | null;
    }
  > = {};

  for (const s of ACTIVE_SECTORS) {
    sectorStats[s.key] = {
      sectorKey: s.key,
      sectorName: s.name,
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      needs_correction: 0,
      avgApprovalHours: null,
    };
  }

  for (const u of updates) {
    const sk = u.sector.key;
    if (!sectorStats[sk]) continue;
    sectorStats[sk].total++;
    if (u.status === "pending") sectorStats[sk].pending++;
    else if (u.status === "approved") sectorStats[sk].approved++;
    else if (u.status === "rejected") sectorStats[sk].rejected++;
    else if (u.status === "needs_correction") sectorStats[sk].needs_correction++;
  }

  // Calc avg approval time per sector
  for (const s of ACTIVE_SECTORS) {
    const approved = updates.filter(
      (u) => u.sector.key === s.key && u.status === "approved" && u.reviewedAt
    );
    if (approved.length === 0) continue;
    const totalHours = approved.reduce((sum, u) => {
      const diff = (u.reviewedAt!.getTime() - u.submittedAt.getTime()) / 3600000;
      return sum + diff;
    }, 0);
    sectorStats[s.key].avgApprovalHours = Math.round(totalHours / approved.length);
  }

  const totals = {
    total: updates.length,
    pending: updates.filter((u) => u.status === "pending").length,
    approved: updates.filter((u) => u.status === "approved").length,
    rejected: updates.filter((u) => u.status === "rejected").length,
    needs_correction: updates.filter((u) => u.status === "needs_correction").length,
  };

  return {
    range,
    sectorStats: Object.values(sectorStats),
    totals,
  };
}

const SEGMENTS = [
  { key: "approved", label: "Published", bar: "bg-published" },
  { key: "pending", label: "Waiting", bar: "bg-sun" },
  { key: "needs_correction", label: "Needs correction", bar: "bg-correction" },
  { key: "rejected", label: "Rejected", bar: "bg-line-strong" },
] as const;

function duration(hours: number | null): string {
  if (hours === null) return "No reviews";
  return hours < 24 ? `${hours} h` : `${Math.round(hours / 24)} d`;
}

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  await requireAdminPage();
  const sp = await searchParams;
  // Opens on the whole year, as in the approved design
  const period: Period = sp.period === "monthly" || sp.period === "quarterly" ? sp.period : "annual";
  const { range, sectorStats, totals } = await getReportData(period);
  const max = Math.max(1, ...sectorStats.map((s) => s.total));

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <h1 className="page-title">Report for {range.label}</h1>
        <ReportExporter period={period} label={range.label} sectorStats={sectorStats} totals={totals} />
      </div>

      <div className="mt-4">
        <FilterTabs
          label="Report period"
          tabs={(
            [
              ["monthly", "This month"],
              ["quarterly", "This quarter"],
              ["annual", "This year"],
            ] as const
          ).map(([value, label]) => ({
            href: `/admin/reports?period=${value}`,
            label,
            active: period === value,
          }))}
        />
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-6 sm:flex sm:flex-wrap sm:gap-x-14">
        <div>
          <dt className="text-muted">Updates sent</dt>
          <dd className="text-[2.75rem] font-bold leading-tight tabular-nums text-ink">{totals.total}</dd>
        </div>
        {SEGMENTS.map((s) => (
          <div key={s.key}>
            <dt className="flex items-center gap-2 text-muted">
              <span aria-hidden className={`size-3 rounded-xs ${s.bar}`} />
              {s.label}
            </dt>
            <dd className="text-[2.75rem] font-bold leading-tight tabular-nums text-ink">{totals[s.key]}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-12">
        <h2 className="text-xl">Updates by sector</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full tabular-nums">
            <thead>
              <tr className="border-b border-line-strong text-left text-sm text-muted">
                <th className="py-2 pr-4 font-normal">Sector</th>
                <th className="w-full py-2 pr-4 font-normal max-sm:hidden">Outcome</th>
                <th className="py-2 pr-4 text-right font-normal">Sent</th>
                <th className="py-2 pr-4 text-right font-normal">Published</th>
                <th className="whitespace-nowrap py-2 text-right font-normal">Review time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {sectorStats.map((r) => (
                <tr key={r.sectorKey}>
                  <th className="py-3.5 pr-4 text-left font-semibold text-ink">
                    <span className="flex items-center gap-3">
                      <SectorTile sector={r.sectorKey} size="sm" />
                      {r.sectorName}
                    </span>
                  </th>
                  <td className="pr-4 max-sm:hidden">
                    <span className="flex h-6 gap-0.5" style={{ width: `${(r.total / max) * 100}%` }}>
                      {SEGMENTS.filter((s) => r[s.key] > 0).map((s) => (
                        <span
                          key={s.key}
                          title={`${s.label}: ${r[s.key]}`}
                          className={`rounded-xs ${s.bar}`}
                          style={{ flex: r[s.key] }}
                        >
                          <span className="sr-only">
                            {s.label}: {r[s.key]}.{" "}
                          </span>
                        </span>
                      ))}
                    </span>
                  </td>
                  <td className="pr-4 text-right font-bold text-ink">{r.total}</td>
                  <td className="pr-4 text-right text-ink">{r.approved}</td>
                  <td className="whitespace-nowrap text-right text-ink">{duration(r.avgApprovalHours)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-muted">
          Review time is the average from an officer sending an update to it being published.
        </p>
      </section>
    </div>
  );
}
