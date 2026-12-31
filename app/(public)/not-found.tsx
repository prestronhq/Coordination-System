import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Notice not found" };

export default function PublicNotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h1 className="text-[2.25rem] leading-tight sm:text-[3rem]">This notice is not here</h1>
      <p className="mt-3 max-w-prose text-lg">It may have been taken down, or the link may be wrong.</p>
      <Button asChild className="mt-7">
        <Link href="/bulletin">See all notices</Link>
      </Button>
    </div>
  );
}
