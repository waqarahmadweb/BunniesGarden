import { Skeleton } from '@/components/ui/skeleton';

export default function CostsLoading() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Skeleton className="h-14 w-1/2" />
      <Skeleton className="h-72 rounded-xl" />
      <Skeleton className="h-52 rounded-xl" />
    </div>
  );
}
