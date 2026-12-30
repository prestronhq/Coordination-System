"use client";
import { ErrorMessage } from "@/components/ErrorMessage";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto max-w-6xl">
      <ErrorMessage reset={reset} where="public" />
    </div>
  );
}
