import Link from "next/link";
import { SectorTile } from "@/components/SectorTile";
import { cn } from "@/lib/utils";

export interface FilterTab {
  href: string;
  label: string;
  active: boolean;
  count?: number;
  sector?: string;
}

/** Sector filter: one line that scrolls sideways on a phone. */
export function FilterTabs({ tabs, label }: { tabs: FilterTab[]; label: string }) {
  return (
    <nav aria-label={label} className="no-scrollbar -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      <ul className="flex gap-6">
        {tabs.map((t) => (
          <li key={t.href} className="shrink-0">
            <Link
              href={t.href}
              aria-current={t.active ? "page" : undefined}
              className={cn(
                "flex h-12 items-center gap-2 border-b-3 font-semibold focus-visible:-outline-offset-3",
                t.active ? "border-blue text-ink" : "border-transparent text-muted hover:text-ink"
              )}
            >
              {t.sector && <SectorTile sector={t.sector} size="sm" />}
              {t.label}
              {t.count !== undefined && <span className="font-normal tabular-nums text-muted">{t.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
