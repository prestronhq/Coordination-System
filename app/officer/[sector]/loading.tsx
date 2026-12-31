import { Bar, Loading, RowsSkeleton } from "@/components/Skeleton";

export default function OfficerLoading() {
  return (
    <Loading>
      <div className="max-w-4xl">
        <Bar className="h-9 w-64" />
        <div className="mt-10">
          <RowsSkeleton rows={4} tile={false} />
        </div>
      </div>
    </Loading>
  );
}
