"use client";
import { ErrorMessage } from "@/components/ErrorMessage";

export default function OfficerError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorMessage reset={reset} where="staff" />;
}
