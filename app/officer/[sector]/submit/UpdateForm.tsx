"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { SectorConfig, SectorFieldDef } from "@/lib/sectors";

interface Values {
  title: string;
  description: string;
  location: string;
  priority: string;
  sectorFields: Record<string, string>;
}

const PRIORITIES = [
  { value: "low", label: "Low", hint: "For the record" },
  { value: "medium", label: "Medium", hint: "Review as normal" },
  { value: "high", label: "High", hint: "Needs action now" },
];

function Field({
  id,
  label,
  required,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {!required && <span className="font-normal text-muted"> (optional)</span>}
      </Label>
      {children}
    </div>
  );
}

export function UpdateForm({ sector, original }: { sector: SectorConfig; original?: Values & { id: string } }) {
  const router = useRouter();
  const [form, setForm] = useState<Values>(
    original ?? { title: "", description: "", location: "", priority: "medium", sectorFields: {} }
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [signedOut, setSignedOut] = useState(false);

  // A draft is kept in this browser tab, so a session that ends mid-way never loses the text
  const draftKey = `draft:${sector.key}:${original?.id ?? "new"}`;
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(draftKey);
      if (saved) setForm(JSON.parse(saved));
    } catch {
      /* no saved draft, or storage is off */
    }
  }, [draftKey]);
  useEffect(() => {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(form));
    } catch {
      /* storage is off: the text still stays on the page */
    }
  }, [draftKey, form]);

  const set = (key: keyof Values, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const setExtra = (key: string, value: string) =>
    setForm((f) => ({ ...f, sectorFields: { ...f.sectorFields, [key]: value } }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSignedOut(false);
    setSubmitting(true);
    try {
      const { title, description, location, priority, sectorFields } = form;
      const res = await fetch(original ? `/api/updates/${original.id}` : "/api/updates", {
        method: original ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, location, priority, sectorFields, sectorKey: sector.key }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setSignedOut(true);
      } else if (res.ok) {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          /* nothing to clear */
        }
        router.push(`/officer/${sector.key}/update/${data.id}`);
        router.refresh();
      } else {
        setError(data.error ?? "Your update was not sent. Please try again.");
      }
    } catch {
      setError("Your update was not sent. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function extraField(field: SectorFieldDef) {
    const id = `sector-${field.key}`;
    const value = form.sectorFields[field.key] ?? "";
    return (
      <Field key={field.key} id={id} label={field.label} required={field.required}>
        {field.type === "select" && field.options ? (
          <select
            id={id}
            value={value}
            onChange={(e) => setExtra(field.key, e.target.value)}
            required={field.required}
            className="field"
          >
            <option value="">Choose one</option>
            {field.options.map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        ) : (
          <Input
            id={id}
            type={field.type}
            {...(field.type === "number" ? { min: 0, step: "any", inputMode: "decimal" as const } : {})}
            value={value}
            onChange={(e) => setExtra(field.key, e.target.value)}
            required={field.required}
          />
        )}
      </Field>
    );
  }

  const [typeField, ...otherFields] = sector.fields;

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6">
      {typeField && extraField(typeField)}
      <Field id="title" label="Title" required>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder="What happened, and where"
          maxLength={150}
          required
        />
      </Field>
      <Field id="location" label="Location" required>
        <Input
          id="location"
          value={form.location}
          onChange={(e) => set("location", e.target.value)}
          placeholder="Sub-county, parish, village or road"
          maxLength={150}
          required
        />
      </Field>
      <Field id="description" label="Description" required>
        <Textarea
          id="description"
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          rows={6}
          maxLength={4000}
          aria-describedby="description-hint"
          required
        />
        <p id="description-hint" className="text-sm text-muted">
          Say who is affected, what is being done and when it should end. You can&apos;t attach files yet, so name any
          supporting documents here.
        </p>
      </Field>
      {otherFields.length > 0 && <div className="grid gap-6 sm:grid-cols-2">{otherFields.map(extraField)}</div>}

      <fieldset>
        <legend className="mb-2 font-semibold text-ink">Priority</legend>
        <div className="grid grid-cols-3 gap-2">
          {PRIORITIES.map((p) => (
            <label
              key={p.value}
              className="rounded border border-line-strong px-3 py-2.5 has-checked:border-blue has-checked:bg-blue-tint has-checked:ring-1 has-checked:ring-blue has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue"
            >
              <input
                type="radio"
                name="priority"
                value={p.value}
                checked={form.priority === p.value}
                onChange={() => set("priority", p.value)}
                className="sr-only"
              />
              <span className="block font-semibold text-ink">{p.label}</span>
              <span className="block text-sm leading-snug text-muted">{p.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {signedOut && (
        <div role="alert" className="rounded bg-correction-tint px-4 py-3 text-ink">
          <p className="font-semibold">Your session has ended. Your text is still here.</p>
          <p className="mt-1">
            <a href="/login" target="_blank" rel="noopener" className="text-link">
              Sign in again in a new tab
            </a>
            , then come back and press the button below.
          </p>
        </div>
      )}
      {error && (
        <p role="alert" className="rounded bg-rejected-tint px-3 py-2.5 font-semibold text-rejected">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" className="max-sm:w-full" disabled={submitting}>
        {submitting ? "Sending…" : original ? "Send correction" : "Send for review"}
      </Button>
    </form>
  );
}
