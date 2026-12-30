"use client";
import { ErrorMessage } from "@/components/ErrorMessage";

export default function RootError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-6xl">
      <ErrorMessage reset={reset} where="public" />
    </main>
  );
}
