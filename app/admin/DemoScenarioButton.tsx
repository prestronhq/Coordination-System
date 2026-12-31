"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CirclePlay, LoaderCircle } from "lucide-react";

export function DemoScenarioButton() {
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function runDemo() {
    setRunning(true);
    setMessage("Running demo scenario…");
    try {
      const res = await fetch("/api/demo/run", { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setMessage(data.message ?? "Demo scenario complete!");
        setTimeout(() => {
          setMessage("");
          router.refresh();
        }, 2500);
      } else {
        setMessage(data.error ?? "Error running demo.");
        setTimeout(() => setMessage(""), 3000);
      }
    } catch {
      setMessage("Something went wrong.");
      setTimeout(() => setMessage(""), 3000);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" onClick={runDemo} disabled={running}>
        {running ? (
          <LoaderCircle aria-hidden className="size-5 animate-spin" />
        ) : (
          <CirclePlay aria-hidden className="size-5" />
        )}
        Run demo scenario
      </Button>
      <p role="status" className="text-sm empty:hidden">
        {message}
      </p>
    </div>
  );
}
