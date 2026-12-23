import { Skeleton } from '@/components/ui/skeleton';

// One order's layout in grey while it loads.
export default function OrderLoading() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Skeleton className="h-14 w-1/2" />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <Skeleton className="h-72 rounded-xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}
