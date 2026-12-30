import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getSectorConfig, parseFields } from "@/lib/sectors";
import { UpdateForm } from "./UpdateForm";

export const metadata: Metadata = { title: "Send an update" };

export default async function SubmitUpdatePage({
  params,
  searchParams,
}: {
  params: Promise<{ sector: string }>;
  searchParams: Promise<{ resubmit?: string }>;
}) {
  const { sector } = await params;
  const { resubmit } = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const sectorConfig = getSectorConfig(sector);
  if (!sectorConfig) notFound();

  // Correcting: open the officer's own returned update, filled in
  const original = resubmit
    ? await prisma.update.findFirst({
        where: { id: resubmit, submittedById: user.id, status: "needs_correction" },
      })
    : null;
  if (resubmit && !original) notFound();

  return (
    <div className="max-w-2xl">
      <Link
        href={original ? `/officer/${sector}/update/${original.id}` : `/officer/${sector}`}
        className="inline-flex items-center gap-1.5 py-2 font-semibold text-muted hover:text-blue"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {original ? "Back to the update" : "My updates"}
      </Link>
      <h1 className="page-title mt-2">{original ? "Correct your update" : "Send an update"}</h1>
      {original?.reviewComment ? (
        <div className="mt-5 rounded-md bg-correction-tint px-4 py-4 text-ink">
          <p className="font-semibold">What the administrator asked for</p>
          <p className="mt-1">{original.reviewComment}</p>
        </div>
      ) : (
        <p className="mt-2 text-lg">The administrator checks it before the public can see it.</p>
      )}
      <UpdateForm
        sector={sectorConfig}
        original={
          original
            ? {
                id: original.id,
                title: original.title,
                description: original.description,
                location: original.location,
                priority: original.priority,
                sectorFields: parseFields(original.sectorFields),
              }
            : undefined
        }
      />
    </div>
  );
}
