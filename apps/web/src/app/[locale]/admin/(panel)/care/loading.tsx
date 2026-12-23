import { Skeleton } from '@/components/ui/skeleton';

// The care list's layout in grey while it loads.
export default function CareLoading() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <Skeleton className="h-14 w-1/2" />
      <div className="grid grid-cols-3 gap-3">
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
        <Skeleton className="h-24" />
      </div>
      <Skeleton className="h-10 w-2/3 rounded-full" />
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-36 rounded-xl" />
      ))}
    </div>
  );
}
