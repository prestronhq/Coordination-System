"use client";
import { ErrorMessage } from "@/components/ErrorMessage";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorMessage reset={reset} where="staff" />;
}
