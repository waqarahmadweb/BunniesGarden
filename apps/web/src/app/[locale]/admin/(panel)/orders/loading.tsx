import { Skeleton } from '@/components/ui/skeleton';

// The orders list's layout in grey while it loads.
export default function OrdersLoading() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Skeleton className="h-14 w-1/2" />
      <Skeleton className="h-10 w-2/3 rounded-full" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-14 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
