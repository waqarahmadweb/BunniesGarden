import { Skeleton } from '@/components/ui/skeleton';

// The litter page's layout in grey while it loads, so nothing jumps.
export default function LitterLoading() {
  return (
    <div className="bg-meadow">
      <div className="mx-auto max-w-(--container-page) px-6 pt-8 pb-16">
        <Skeleton className="mb-6 h-5 w-28" />
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="flex flex-col gap-6">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-14 w-3/4" />
            <Skeleton className="h-12 w-1/2" />
            <Skeleton className="h-14 rounded-full" />
            <Skeleton className="h-14 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
