import { CircleCheck, CircleX, Clock, Flag, PencilLine } from "lucide-react";
import { STATUS_LABELS } from "@/lib/sectors";
import { cn } from "@/lib/utils";

const STATUS: Record<string, { Icon: React.ElementType; color: string }> = {
  pending: { Icon: Clock, color: "text-waiting" },
  approved: { Icon: CircleCheck, color: "text-published" },
  rejected: { Icon: CircleX, color: "text-rejected" },
  needs_correction: { Icon: PencilLine, color: "text-correction" },
};

export function Status({ status, className }: { status: string; className?: string }) {
  const { Icon, color } = STATUS[status] ?? STATUS.pending;
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold", color, className)}>
      <Icon aria-hidden className="size-4 shrink-0" strokeWidth={2.5} />
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

/** Only high priority is flagged, so that it stands out. */
export function HighPriority({ priority }: { priority: string }) {
  if (priority !== "high") return null;
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-rejected px-1.5 py-0.5 text-[0.8125rem] font-semibold leading-tight text-white">
      <Flag aria-hidden className="size-3" strokeWidth={3} />
      High priority
    </span>
  );
}
