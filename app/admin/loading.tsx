import { Bar, Loading, RowsSkeleton } from "@/components/Skeleton";

export default function AdminLoading() {
  return (
    <Loading>
      <Bar className="h-9 w-56" />
      <Bar className="mt-4 w-80 max-w-full" />
      <div className="mt-8">
        <RowsSkeleton rows={6} />
      </div>
    </Loading>
  );
}
