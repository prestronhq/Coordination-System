import { formatDay } from "./utils";

export interface SectorFieldDef {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "date";
  options?: string[];
  required?: boolean;
  /** Staff see it. It is never shown on the public site, because it can name private people. */
  internal?: boolean;
}

export interface SectorConfig {
  key: string;
  name: string;
  icon: string;
  isActive: boolean;
  fields: SectorFieldDef[];
}

export const ACTIVE_SECTORS: SectorConfig[] = [
  {
    key: "electricity",
    name: "Electricity",
    icon: "Zap",
    isActive: true,
    fields: [
      {
        key: "type",
        label: "Update type",
        type: "select",
        options: [
          "Power outage",
          "Transformer fault",
          "Scheduled maintenance",
          "New connection",
          "Power restoration",
        ],
        required: true,
      },
      {
        key: "affectedHouseholds",
        label: "Affected households (est.)",
        type: "number",
        required: false,
      },
      { key: "parish", label: "Parish", type: "text", required: false },
    ],
  },
  {
    key: "roads",
    name: "Roads",
    icon: "Route",
    isActive: true,
    fields: [
      {
        key: "type",
        label: "Update type",
        type: "select",
        options: [
          "Construction",
          "Repair",
          "Maintenance",
          "Bridge construction",
          "Closure",
        ],
        required: true,
      },
      { key: "roadName", label: "Road name", type: "text", required: false },
      {
        key: "distanceKm",
        label: "Distance (km)",
        type: "number",
        required: false,
      },
    ],
  },
  {
    key: "water",
    name: "Water",
    icon: "Droplets",
    isActive: true,
    fields: [
      {
        key: "type",
        label: "Update type",
        type: "select",
        options: [
          "Supply interruption",
          "Borehole repair",
          "New connection",
          "Pipeline maintenance",
          "Quality inspection",
        ],
        required: true,
      },
      {
        key: "expectedCompletion",
        label: "Expected completion",
        type: "date",
        required: false,
      },
    ],
  },
  {
    key: "health",
    name: "Health",
    icon: "HeartPulse",
    isActive: true,
    fields: [
      {
        key: "type",
        label: "Update type",
        type: "select",
        options: [
          "Immunization campaign",
          "Disease outbreak",
          "Health center upgrade",
          "Medical outreach",
          "Public health notice",
        ],
        required: true,
      },
      {
        key: "targetPopulation",
        label: "Target population",
        type: "text",
        required: false,
      },
      {
        key: "dateRangeStart",
        label: "Date range start",
        type: "date",
        required: false,
      },
      {
        key: "dateRangeEnd",
        label: "Date range end",
        type: "date",
        required: false,
      },
    ],
  },
  {
    key: "education",
    name: "Education",
    icon: "GraduationCap",
    isActive: true,
    fields: [
      {
        key: "type",
        label: "Update type",
        type: "select",
        options: [
          "School construction",
          "Classroom renovation",
          "Teacher recruitment",
          "Examination activity",
          "School inspection",
        ],
        required: true,
      },
      { key: "schoolName", label: "School name", type: "text", required: true },
    ],
  },
  {
    key: "land",
    name: "Land",
    icon: "Mountain",
    isActive: true,
    fields: [
      {
        key: "type",
        label: "Update type",
        type: "select",
        options: [
          "Registration",
          "Boundary dispute",
          "Land allocation",
          "Survey",
          "Community sensitization",
        ],
        required: true,
      },
      {
        key: "partiesInvolved",
        label: "Parties involved",
        type: "text",
        required: false,
        internal: true,
      },
    ],
  },
];

export const FUTURE_SECTORS: SectorConfig[] = [
  { key: "agriculture", name: "Agriculture", icon: "🌾", isActive: false, fields: [] },
  { key: "security", name: "Security", icon: "🛡️", isActive: false, fields: [] },
  { key: "trade", name: "Trade and Commerce", icon: "🏪", isActive: false, fields: [] },
  { key: "environment", name: "Environment", icon: "🌿", isActive: false, fields: [] },
  { key: "community", name: "Community Development", icon: "🏘️", isActive: false, fields: [] },
  { key: "forestry", name: "Forestry", icon: "🌲", isActive: false, fields: [] },
  { key: "youth", name: "Youth Affairs", icon: "👥", isActive: false, fields: [] },
  { key: "gender", name: "Gender Services", icon: "♀️", isActive: false, fields: [] },
  { key: "disaster", name: "Disaster Management", icon: "🚨", isActive: false, fields: [] },
  { key: "tourism", name: "Tourism", icon: "🏛️", isActive: false, fields: [] },
];

export function getSectorConfig(key: string): SectorConfig | undefined {
  return ACTIVE_SECTORS.find((s) => s.key === key);
}

export const STATUS_LABELS: Record<string, string> = {
  pending: "Waiting for review",
  approved: "Published",
  rejected: "Rejected",
  needs_correction: "Needs correction",
};

export const PRIORITY_LABELS: Record<string, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
};

const PRIORITY_RANK: Record<string, number> = { high: 0, medium: 1, low: 2 };

/** High priority first, then whichever has waited longest. */
export function byUrgency(
  a: { priority: string; submittedAt: Date },
  b: { priority: string; submittedAt: Date }
): number {
  return (
    (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1) ||
    a.submittedAt.getTime() - b.submittedAt.getTime()
  );
}

export function parseFields(json: string | null | undefined): Record<string, string> {
  try {
    return JSON.parse(json || "{}") ?? {};
  } catch {
    return {};
  }
}

/** Filled-in sector fields, labelled and formatted for reading. */
export function describeFields(
  sectorKey: string,
  json: string,
  { publicOnly = false }: { publicOnly?: boolean } = {}
): { key: string; label: string; value: string }[] {
  const values = parseFields(json);
  return (getSectorConfig(sectorKey)?.fields ?? [])
    .filter((f) => values[f.key] && !(publicOnly && f.internal))
    .map((f) => ({
      key: f.key,
      label: f.label,
      value:
        f.type === "date"
          ? formatDay(values[f.key])
          : f.type === "number"
            ? Number(values[f.key]).toLocaleString("en-UG")
            : String(values[f.key]),
    }));
}
