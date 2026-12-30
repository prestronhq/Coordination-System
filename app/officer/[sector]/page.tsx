import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SquarePen } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getSectorConfig } from "@/lib/sectors";
import { SectorTile } from "@/components/SectorTile";
import { UpdateRow } from "@/components/UpdateRow";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "My updates" };

export default async function OfficerDashboard({
  params,
}: {
  params: Promise<{ sector: string }>;
}) {
  const { sector } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const sectorConfig = getSectorConfig(sector);
  const updates = await prisma.update.findMany({
    where: { sector: { key: sector }, submittedById: user.id },
    orderBy: { submittedAt: "desc" },
    include: { sector: true },
  });

  const groups = [
    { title: "Needs your correction", status: "needs_correction" },
    { title: "Waiting for review", status: "pending" },
    { title: "Published", status: "approved" },
    { title: "Rejected", status: "rejected" },
  ]
    .map((g) => ({ ...g, items: updates.filter((u) => u.status === g.status) }))
    .filter((g) => g.items.length > 0);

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

      {updates.length === 0 && (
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
              <span className="font-normal tabular-nums text-muted">{g.items.length}</span>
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
    </div>
  );
}
