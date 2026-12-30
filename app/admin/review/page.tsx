import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ACTIVE_SECTORS, byUrgency } from "@/lib/sectors";
import { FilterTabs } from "@/components/FilterTabs";
import { UpdateRow } from "@/components/UpdateRow";
import { requireAdminPage } from "@/lib/guards";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Review queue" };

export default async function ReviewQueuePage({
  searchParams,
}: {
  searchParams: Promise<{ sector?: string; priority?: string }>;
}) {
  await requireAdminPage();
  const { sector = "", priority = "" } = await searchParams;

  const open = await prisma.update.findMany({
    where: { status: { in: ["pending", "needs_correction"] } },
    include: { sector: true },
  });
  open.sort(byUrgency);

  const pending = open.filter((u) => u.status === "pending");
  const shown = open.filter(
    (u) => (!sector || u.sector.key === sector) && (!priority || u.priority === priority)
  );
  const waiting = shown.filter((u) => u.status === "pending");
  const returned = shown.filter((u) => u.status === "needs_correction");

  return (
    <div>
      <h1 className="page-title">Review queue</h1>
      <p className="mt-1 text-lg">High priority first, then the ones that have waited longest.</p>

      <div className="mt-4">
        <FilterTabs
          label="Filter the queue"
          tabs={[
            { href: "/admin/review", label: "All", active: !sector && !priority, count: pending.length },
            {
              href: "/admin/review?priority=high",
              label: "High priority",
              active: priority === "high",
              count: pending.filter((u) => u.priority === "high").length,
            },
            ...ACTIVE_SECTORS.map((s) => ({
              href: `/admin/review?sector=${s.key}`,
              label: s.name,
              sector: s.key,
              active: sector === s.key,
              count: pending.filter((u) => u.sector.key === s.key).length,
            })),
          ]}
        />
      </div>

      {waiting.length === 0 ? (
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
        </section>
      )}
    </div>
  );
}
