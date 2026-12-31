import { cn } from "@/lib/utils";

/** A still grey bar in the shape of the text that is coming. No animation. */
export function Bar({ className }: { className?: string }) {
  return <div aria-hidden className={cn("h-4 rounded bg-wash", className)} />;
}

/** A list of rows shaped like UpdateRow, so the page does not jump when the data arrives. */
export function RowsSkeleton({ rows = 6, tile = true }: { rows?: number; tile?: boolean }) {
  return (
    <ul aria-hidden className="divide-y divide-line">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex items-start gap-4 py-4">
          {tile && <div className="size-10 shrink-0 rounded bg-wash" />}
          <div className="flex-1 space-y-2.5 pt-0.5">
            <Bar className="h-5 w-3/4 max-w-xl" />
            <Bar className="w-1/2 max-w-sm" />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Announces loading to screen readers once, around the visible placeholder. */
export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      {children}
    </div>
  );
}
