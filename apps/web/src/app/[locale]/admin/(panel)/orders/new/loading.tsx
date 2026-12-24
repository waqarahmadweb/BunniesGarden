import { Skeleton } from '@/components/ui/skeleton';

// The sale form's layout in grey while it loads.
export default function NewSaleLoading() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Skeleton className="h-6 w-28" />
      <Skeleton className="h-14 w-1/2" />
      <Skeleton className="h-96 rounded-xl" />
    </div>
  );
}
