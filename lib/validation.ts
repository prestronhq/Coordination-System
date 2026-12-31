import { getSectorConfig } from "@/lib/sectors";

export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const LIMITS = { title: 150, location: 150, description: 4000, comment: 1000, field: 200 } as const;

export interface UpdateInput {
  title: string;
  description: string;
  location: string;
  priority: Priority;
  sectorFields: Record<string, string>;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Checks what an officer sent. Returns plain-language errors that say what to fix.
 * Sector fields are kept only if the sector defines them, so nothing else is stored.
 */
export function parseUpdateInput(
  body: unknown,
  sectorKey: string
): { ok: true; data: UpdateInput } | { ok: false; error: string } {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;
  const title = text(b.title);
  const description = text(b.description);
  const location = text(b.location);

  if (!title || !description || !location) {
    return { ok: false, error: "Fill in the title, location and description, then send again." };
  }
  if (title.length > LIMITS.title) {
    return { ok: false, error: `Shorten the title to ${LIMITS.title} characters or fewer.` };
  }
  if (location.length > LIMITS.location) {
    return { ok: false, error: `Shorten the location to ${LIMITS.location} characters or fewer.` };
  }
  if (description.length > LIMITS.description) {
    return { ok: false, error: `Shorten the description to ${LIMITS.description} characters or fewer.` };
  }

  const priority = b.priority === undefined ? "medium" : b.priority;
  if (!PRIORITIES.includes(priority as Priority)) {
    return { ok: false, error: "Choose low, medium or high priority." };
  }

  const raw = (b.sectorFields && typeof b.sectorFields === "object" ? b.sectorFields : {}) as Record<string, unknown>;
  const sectorFields: Record<string, string> = {};
  for (const def of getSectorConfig(sectorKey)?.fields ?? []) {
    const value = typeof raw[def.key] === "number" ? String(raw[def.key]) : text(raw[def.key]);
    if (!value) {
      if (def.required) return { ok: false, error: `Fill in “${def.label}”, then send again.` };
      continue;
    }
    if (value.length > LIMITS.field) {
      return { ok: false, error: `Shorten “${def.label}” to ${LIMITS.field} characters or fewer.` };
    }
    if (def.type === "select" && def.options && !def.options.includes(value)) {
      return { ok: false, error: `Choose one of the listed options for “${def.label}”.` };
    }
    if (def.type === "number" && !Number.isFinite(Number(value))) {
      return { ok: false, error: `“${def.label}” must be a number.` };
    }
    sectorFields[def.key] = value;
  }

  return { ok: true, data: { title, description, location, priority: priority as Priority, sectorFields } };
}
