import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { describeFields, PRIORITY_LABELS } from "@/lib/sectors";
import { FieldList } from "@/components/FieldList";
import { HighPriority, Status } from "@/components/Status";
import { Button } from "@/components/ui/button";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Update" };

export default async function UpdateDetailPage({
  params,
}: {
  params: Promise<{ sector: string; id: string }>;
}) {
  const { sector, id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const update = await prisma.update.findUnique({
    where: { id },
    include: { sector: true },
  });

  if (!update || update.sector.key !== sector || update.submittedById !== user.id) {
    notFound();
  }

  const returned = update.status === "needs_correction";
  const rejected = update.status === "rejected";

  return (
    <div>
      <Link
        href={`/officer/${sector}`}
        className="inline-flex items-center gap-1.5 py-2 font-semibold text-muted hover:text-blue"
      >
        <ArrowLeft aria-hidden className="size-4" />
        My updates
      </Link>
      <h1 className="page-title mt-2 max-w-3xl">{update.title}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Status status={update.status} />
        <HighPriority priority={update.priority} />
      </div>

      {(returned || rejected) && update.reviewComment && (
        <div className={`mt-6 max-w-3xl rounded-md px-5 py-5 text-ink ${returned ? "bg-correction-tint" : "bg-rejected-tint"}`}>
          <h2 className="text-lg">{returned ? "The administrator asked for a correction" : "Why this was rejected"}</h2>
          <p className="mt-1 text-lg">{update.reviewComment}</p>
          {returned && (
            <Button asChild className="mt-4">
              <Link href={`/officer/${sector}/submit?resubmit=${update.id}`}>Correct this update</Link>
            </Button>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <p className="max-w-[65ch] whitespace-pre-wrap text-lg leading-relaxed text-ink">{update.description}</p>
        <section>
          <h2 className="mb-3 text-lg">Details</h2>
          <FieldList
            items={[
              { key: "location", label: "Location", value: update.location },
              ...describeFields(sector, update.sectorFields),
              { key: "priority", label: "Priority", value: PRIORITY_LABELS[update.priority] ?? update.priority },
              { key: "submitted", label: "Sent", value: formatDateTime(update.submittedAt) },
              ...(update.reviewedAt
                ? [{ key: "reviewed", label: "Last reviewed", value: formatDateTime(update.reviewedAt) }]
                : []),
            ]}
          />
          {update.status === "approved" && (
            <Link href={`/bulletin/${update.id}`} className="text-link mt-4 inline-block py-2">
              See it on the public site
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
