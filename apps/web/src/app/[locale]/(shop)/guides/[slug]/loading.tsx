import { Skeleton } from '@/components/ui/skeleton';

// The guide's layout in grey while it loads, so nothing jumps.
export default function GuideLoading() {
  return (
    <div className="bg-meadow">
      <div className="mx-auto flex max-w-(--container-prose) flex-col gap-4 px-6 pt-8 pb-12">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-5 w-3/4" />
      </div>
    </div>
  );
}
