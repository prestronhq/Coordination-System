import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { pageHref } from "@/lib/paging";

/** Previous / next links that keep the current filters in the address. Shows nothing for one page. */
export function Pager({
  path,
  params,
  page,
  pages,
}: {
  path: string;
  params: Record<string, string | undefined>;
  page: number;
  pages: number;
}) {
  if (pages <= 1) return null;
  const link = "inline-flex h-11 items-center gap-2 rounded px-3 font-semibold text-blue hover:bg-wash";
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-4">
      {page > 1 ? (
        <Link href={pageHref(path, params, page - 1)} rel="prev" className={link}>
          <ArrowLeft aria-hidden className="size-5" />
          Newer
        </Link>
      ) : (
        <span />
      )}
      <p className="text-muted" aria-live="polite">
        Page {page} of {pages}
      </p>
      {page < pages ? (
        <Link href={pageHref(path, params, page + 1)} rel="next" className={link}>
          Older
          <ArrowRight aria-hidden className="size-5" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
