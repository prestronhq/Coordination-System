import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { describeFields } from "@/lib/sectors";
import { FieldList } from "@/components/FieldList";
import { SectorTile } from "@/components/SectorTile";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Params = { params: Promise<{ id: string }> };

// Only approved updates visible — enforced at query level
const getNotice = cache((id: string) =>
  prisma.update.findFirst({ where: { id, status: "approved" }, include: { sector: true } })
);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const notice = await getNotice((await params).id);
  return { title: notice?.title ?? "Notice not found" };
}

export default async function BulletinDetailPage({ params }: Params) {
  const { id } = await params;
  const update = await getNotice(id);
  if (!update) notFound();

  const more = await prisma.update.findMany({
    where: { status: "approved", sectorId: update.sectorId, id: { not: id } },
    orderBy: { publishedAt: "desc" },
    take: 3,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6">
      <Link href="/bulletin" className="inline-flex min-h-11 items-center gap-1.5 py-2 font-semibold text-muted hover:text-blue">
        <ArrowLeft aria-hidden className="size-4" />
        All notices
      </Link>

      <article className="mt-6 grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <p className="flex items-center gap-3 text-lg font-semibold text-ink">
            <SectorTile sector={update.sector.key} />
            {update.sector.name}
          </p>
          <h1 className="mt-5 text-[2.25rem] leading-[1.08] sm:text-[3rem]">{update.title}</h1>
          <p className="mt-6 max-w-[65ch] whitespace-pre-wrap text-lg leading-relaxed text-ink">{update.description}</p>
        </div>
        <aside>
          <h2 className="mb-3 text-xl">Details</h2>
          <FieldList
            items={[
              { key: "location", label: "Where", value: update.location },
              { key: "published", label: "Published", value: formatDate(update.publishedAt) },
              ...describeFields(update.sector.key, update.sectorFields, { publicOnly: true }),
            ]}
          />
        </aside>
      </article>

      {more.length > 0 && (
        <section className="mt-16 border-t border-line pt-8">
          <h2 className="text-xl">More {update.sector.name.toLowerCase()} notices</h2>
          <ul className="mt-2 divide-y divide-line">
            {more.map((u) => (
              <li key={u.id}>
                <Link href={`/bulletin/${u.id}`} className="group block py-4">
                  <span className="block text-lg font-semibold text-ink group-hover:text-blue">{u.title}</span>
                  <span className="text-sm text-muted">
                    {u.location}, {formatDate(u.publishedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
