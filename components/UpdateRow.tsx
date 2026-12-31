import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SectorTile } from "@/components/SectorTile";
import { HighPriority, Status } from "@/components/Status";
import { timeAgo } from "@/lib/utils";

export interface RowUpdate {
  id: string;
  title: string;
  location: string;
  priority: string;
  status: string;
  submittedAt: Date;
  sector: { key: string; name: string };
}

/** One update in a staff list. The whole row is the link. */
export function UpdateRow({
  update,
  href,
  showStatus = true,
  showSector = true,
  children,
}: {
  update: RowUpdate;
  href: string;
  showStatus?: boolean;
  showSector?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <li>
      <Link href={href} className="group flex items-start gap-4 py-4 hover:bg-wash sm:-mx-3 sm:rounded sm:px-3">
        {showSector && <SectorTile sector={update.sector.key} />}
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="line-clamp-3 text-[1.0625rem] font-semibold leading-snug text-ink group-hover:text-blue">
              {update.title}
            </span>
            <HighPriority priority={update.priority} />
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
            {showStatus && <Status status={update.status} />}
            <span>
              {showSector && `${update.sector.name}, `}
              {update.location}
            </span>
            <span>Sent {timeAgo(update.submittedAt)}</span>
          </span>
          {children}
        </span>
        <ChevronRight aria-hidden className="mt-2 size-5 shrink-0 text-line-strong group-hover:text-blue" />
      </Link>
    </li>
  );
}
