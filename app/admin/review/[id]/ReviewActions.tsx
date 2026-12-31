"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CircleCheck, CircleX, PencilLine } from "lucide-react";

const CHOICES = [
  {
    value: "approve",
    label: "Publish",
    hint: "Goes on the public site now",
    Icon: CircleCheck,
    color: "text-published",
    submit: "Publish this update",
    variant: "success",
  },
  {
    value: "needs_correction",
    label: "Ask for a correction",
    hint: "Goes back to the officer",
    Icon: PencilLine,
    color: "text-correction",
    submit: "Send back to the officer",
    variant: "warning",
  },
  {
    value: "reject",
    label: "Reject",
    hint: "Closed, and never made public",
    Icon: CircleX,
    color: "text-rejected",
    submit: "Reject this update",
    variant: "destructive",
  },
] as const;

export function ReviewActions({ updateId }: { updateId: string }) {
  const router = useRouter();
  const [action, setAction] = useState<"approve" | "reject" | "needs_correction" | null>(null);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit() {
    if (!action) return;
    if ((action === "reject" || action === "needs_correction") && !comment.trim()) {
      setError("Tell the officer why first.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`/api/admin/updates/${updateId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, comment: comment.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        router.refresh();
        router.push("/admin/review");
      } else {
        setError(data.error ?? "Your decision was not saved. Please try again.");
      }
    } catch {
      setError("Your decision was not saved. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const chosen = CHOICES.find((c) => c.value === action);

  return (
    <section className="rounded-md bg-wash p-5">
      <fieldset>
        <legend className="mb-3 text-lg font-bold text-ink">Your decision</legend>
        <div className="space-y-2">
          {CHOICES.map(({ value, label, hint, Icon, color }) => (
            <label
              key={value}
              className="flex items-start gap-3 rounded border border-line-strong bg-paper px-3 py-2.5 hover:border-ink has-checked:border-ink has-checked:ring-1 has-checked:ring-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue"
            >
              <input
                type="radio"
                name="decision"
                value={value}
                checked={action === value}
                onChange={() => {
                  setAction(value);
                  setError("");
                }}
                className="sr-only"
              />
              <Icon aria-hidden className={`mt-0.5 size-5 shrink-0 ${color}`} strokeWidth={2.5} />
              <span className="leading-snug">
                <span className="block font-semibold text-ink">{label}</span>
                <span className="block text-sm text-muted">{hint}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {chosen && (
        <div className="mt-5 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="comment">
              {action === "approve" ? (
                <>
                  Note for the record <span className="font-normal text-muted">(optional)</span>
                </>
              ) : action === "reject" ? (
                "Why is it rejected?"
              ) : (
                "What should the officer change?"
              )}
            </Label>
            <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={4} />
          </div>
          {error && (
            <p role="alert" className="font-semibold text-rejected">
              {error}
            </p>
          )}
          <Button onClick={submit} disabled={loading} className="w-full" variant={chosen.variant}>
            {loading ? "Saving…" : chosen.submit}
          </Button>
        </div>
      )}
    </section>
  );
}
