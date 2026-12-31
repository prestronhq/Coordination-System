import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { DistrictScene } from "@/components/DistrictScene";
import { SectorTile } from "@/components/SectorTile";
import { ACTIVE_SECTORS, describeFields } from "@/lib/sectors";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

async function getNotices() {
  const [recent, perSector, sectors] = await Promise.all([
    prisma.update.findMany({
      where: { status: "approved" },
      orderBy: { publishedAt: "desc" },
      take: 6,
      include: { sector: true },
    }),
    prisma.update.groupBy({
      by: ["sectorId"],
      where: { status: "approved" },
      _count: { id: true },
    }),
    prisma.sector.findMany(),
  ]);
  const counts: Record<string, number> = {};
  for (const s of sectors) {
    counts[s.key] = perSector.find((p) => p.sectorId === s.id)?._count.id ?? 0;
  }
  return { recent, counts };
}

export default async function HomePage() {
  const { recent, counts } = await getNotices();
  const [lead, ...rest] = recent;

  return (
    <>
      <section className="on-blue relative overflow-hidden bg-linear-to-b from-blue to-[#7ea4f0]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
          <h1 className="max-w-xl text-[2.25rem] leading-[1.05] text-white sm:text-[3.25rem]">
            What is happening in Lira District
          </h1>
          <p className="mt-4 max-w-lg text-balance text-lg text-white">
            Official notices on power, roads, water, health, schools and land.
          </p>
          <form action="/bulletin" role="search" className="mt-6 flex max-w-lg gap-2">
            <input
              name="q"
              aria-label="Search notices by place or topic"
              placeholder="Your sub-county, road or topic"
              className="field h-12 min-w-0 border-transparent"
            />
            <Button type="submit" size="lg" className="bg-ink px-4 hover:bg-blue-deep sm:px-6">
              <Search aria-hidden className="size-5" />
              <span className="max-sm:sr-only">Search</span>
            </Button>
          </form>
        </div>
        <DistrictScene className="-mt-4 block h-52 w-full sm:-mt-24 sm:h-80 lg:-mt-36 lg:h-105" />
      </section>

      <nav aria-label="Notices by sector" className="border-b border-line">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 px-4 py-3 sm:grid-cols-3 sm:px-6 lg:grid-cols-6">
          {ACTIVE_SECTORS.map((s) => (
            <li key={s.key}>
              <Link href={`/bulletin?sector=${s.key}`} className="group flex items-center gap-3 py-3">
                <SectorTile sector={s.key} />
                <span className="leading-tight">
                  <span className="block font-semibold text-ink group-hover:text-blue">{s.name}</span>
                  <span className="text-sm text-muted">
                    {counts[s.key] ?? 0} {counts[s.key] === 1 ? "notice" : "notices"}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {lead ? (
          <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
            <article>
              <h2 className="mb-5 text-xl">Latest notice</h2>
              <SectorTile sector={lead.sector.key} size="lg" />
              <h3 className="mt-5 text-[2rem] leading-[1.1] sm:text-[2.5rem]">
                <Link href={`/bulletin/${lead.id}`} className="hover:text-blue">
                  {lead.title}
                </Link>
              </h3>
              <p className="mt-3 text-muted">
                {lead.location}, {formatDate(lead.publishedAt)}
              </p>
              <p className="mt-4 line-clamp-5 text-lg leading-relaxed">{lead.description}</p>
              <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
                {describeFields(lead.sector.key, lead.sectorFields, { publicOnly: true }).map((f) => (
                  <div key={f.key}>
                    <dt className="text-sm text-muted">{f.label}</dt>
                    <dd className="text-lg font-bold text-ink">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <Button asChild className="mt-7">
                <Link href={`/bulletin/${lead.id}`}>Read the full notice</Link>
              </Button>
            </article>

            <div>
              <h2 className="mb-2 text-xl">Earlier notices</h2>
              <ul className="divide-y divide-line">
                {rest.map((u) => (
                  <li key={u.id}>
                    <Link href={`/bulletin/${u.id}`} className="group flex gap-4 py-4">
                      <SectorTile sector={u.sector.key} />
                      <span className="min-w-0">
                        <span className="block text-lg font-semibold leading-snug text-ink group-hover:text-blue">
                          {u.title}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted">
                          {u.location}, {formatDate(u.publishedAt)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/bulletin" className="text-link mt-4 inline-flex min-h-11 items-center gap-1.5 py-2">
                See all notices <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-8">
            <h2 className="text-2xl">No notices yet</h2>
            <p className="mt-2 text-lg">New notices appear here as soon as the district publishes them.</p>
          </div>
        )}
      </section>
    </>
  );
}
