import { Zap, Route, Droplets, HeartPulse, GraduationCap, LandPlot, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const SIGNS: Record<string, { Icon: React.ElementType; bg: string }> = {
  electricity: { Icon: Zap, bg: "bg-electricity" },
  roads: { Icon: Route, bg: "bg-roads" },
  water: { Icon: Droplets, bg: "bg-water" },
  health: { Icon: HeartPulse, bg: "bg-health" },
  education: { Icon: GraduationCap, bg: "bg-education" },
  land: { Icon: LandPlot, bg: "bg-land" },
};

const SIZES = {
  sm: "size-7 rounded [&>svg]:size-4",
  md: "size-10 rounded [&>svg]:size-5.5",
  lg: "size-14 rounded-md [&>svg]:size-8",
};

/** The sector's sign: one colour and one pictogram, the same everywhere. */
export function SectorTile({
  sector,
  size = "md",
  className,
}: {
  sector: string;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { Icon, bg } = SIGNS[sector] ?? { Icon: MapPin, bg: "bg-muted" };
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center text-white", bg, SIZES[size], className)}
    >
      <Icon strokeWidth={2.25} />
    </span>
  );
}
