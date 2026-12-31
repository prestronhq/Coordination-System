import { Bar, Loading, RowsSkeleton } from "@/components/Skeleton";

export default function PublicLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <Loading>
        <Bar className="h-10 w-64 sm:h-12" />
        <Bar className="mt-8 h-12 w-full max-w-2xl" />
        <div className="mt-6">
          <RowsSkeleton rows={6} />
        </div>
      </Loading>
    </div>
  );
}
