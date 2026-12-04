import { Skeleton } from "@/components/ui/skeleton";

/** Route-level loading state — mirrors the dashboard layout to avoid layout shift. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-4 sm:gap-6" aria-busy="true" aria-label="Loading">
      <Skeleton className="h-8 w-44" />
      <Skeleton className="h-36 w-full rounded-xl" />
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        <Skeleton className="h-72 w-full rounded-xl lg:col-span-7" />
        <Skeleton className="h-72 w-full rounded-xl lg:col-span-5" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}
