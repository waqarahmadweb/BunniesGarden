import { Skeleton } from '@/components/ui/skeleton';

// The orders list's layout in grey while it loads.
export default function OrdersLoading() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Skeleton className="h-14 w-1/2" />
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-44 rounded-xl" />
      ))}
    </div>
  );
}
