import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AdminNotFound() {
  return (
    <div>
      <h1 className="page-title">That update is not here</h1>
      <p className="mt-3 max-w-prose text-lg">The link may be wrong. Find it in the list of all updates.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/admin/search">All updates</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/admin/review">Review queue</Link>
        </Button>
      </div>
    </div>
  );
}
