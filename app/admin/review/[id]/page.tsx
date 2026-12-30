import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { DEMO_USERS } from "@/lib/auth";
import { describeFields, PRIORITY_LABELS } from "@/lib/sectors";
import { FieldList } from "@/components/FieldList";
import { SectorTile } from "@/components/SectorTile";
import { HighPriority, Status } from "@/components/Status";
import { formatDateTime } from "@/lib/utils";
import { ReviewActions } from "./ReviewActions";
import { requireAdminPage } from "@/lib/guards";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const metadata: Metadata = { title: "Review an update" };

export default async function ReviewDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  const update = await prisma.update.findUnique({ where: { id }, include: { sector: true } });
  if (!update) notFound();

  const nameOf = (userId: string | null) => DEMO_USERS.find((u) => u.id === userId)?.name ?? userId ?? "";
  const canReview = update.status === "pending" || update.status === "needs_correction";
  // A pending update that already has a review was returned once and has been corrected
  const corrected = update.status === "pending" && !!update.reviewedAt;

  const history = [
    { what: `Sent by ${nameOf(update.submittedById)}`, when: update.submittedAt, note: null as string | null },
    ...(update.reviewedAt
      ? [
          {
            what: `${
              update.status === "approved"
                ? "Published"
                : update.status === "rejected"
                  ? "Rejected"
                  : "Correction requested"
            } by ${nameOf(update.reviewedById)}`,
            when: update.reviewedAt,
            note: update.reviewComment,
          },
        ]
      : []),
    ...(corrected ? [{ what: "Corrected and sent again", when: null, note: null }] : []),
  ];

  return (
    <div>
      <Link
        href="/admin/review"
        className="inline-flex min-h-11 items-center gap-1.5 py-2 font-semibold text-muted hover:text-blue"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Review queue
      </Link>

      <div className="mt-3 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="flex items-center gap-2.5 font-semibold text-ink">
              <SectorTile sector={update.sector.key} size="sm" />
              {update.sector.name}
            </span>
            <Status status={update.status} />
            <HighPriority priority={update.priority} />
          </p>
          <h1 className="page-title mt-4">{update.title}</h1>
          <p className="mt-4 max-w-[65ch] whitespace-pre-wrap text-lg leading-relaxed text-ink">{update.description}</p>

          <h2 className="mb-3 mt-9 text-lg">Details</h2>
          <FieldList
            items={[
              { key: "location", label: "Location", value: update.location },
              ...describeFields(update.sector.key, update.sectorFields),
              { key: "priority", label: "Priority", value: PRIORITY_LABELS[update.priority] ?? update.priority },
            ]}
          />

          <h2 className="mt-9 text-lg">History</h2>
          <ol className="mt-3">
            {history.map((h, i) => (
              <li key={i} className="relative pb-5 pl-7 last:pb-0">
                {i < history.length - 1 && <span aria-hidden className="absolute bottom-0 left-1.25 top-2 w-0.5 bg-line" />}
                <span aria-hidden className="absolute left-0 top-1.5 size-3 rounded-full bg-blue" />
                <p className="font-semibold text-ink">{h.what}</p>
                {h.when && <p className="text-sm text-muted">{formatDateTime(h.when)}</p>}
                {h.note && <p className="mt-1.5 max-w-[65ch]">{h.note}</p>}
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:sticky lg:top-10 lg:self-start">
          {canReview ? (
            <ReviewActions updateId={update.id} />
          ) : update.status === "approved" ? (
            <section className="rounded-md bg-published-tint p-5">
              <h2 className="text-lg">On the public site</h2>
              <p className="mt-1">Published {formatDateTime(update.publishedAt)}.</p>
              <Link href={`/bulletin/${update.id}`} className="text-link mt-2 inline-flex min-h-11 items-center py-2">
                See the public notice
              </Link>
            </section>
          ) : (
            <section className="rounded-md bg-rejected-tint p-5">
              <h2 className="text-lg">Rejected</h2>
              <p className="mt-1">This update is closed and is not public.</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
