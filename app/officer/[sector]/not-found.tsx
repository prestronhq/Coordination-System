"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function OfficerNotFound() {
  // The address is /officer/<sector>/...: send them to that sector's list
  const sector = usePathname().split("/")[2];
  return (
    <div>
      <h1 className="page-title">That update is not here</h1>
      <p className="mt-3 max-w-prose text-lg">The link may be wrong. You can only open your own updates.</p>
      <Button asChild className="mt-7">
        <Link href={sector ? `/officer/${sector}` : "/login"}>My updates</Link>
      </Button>
    </div>
  );
}
