import { Skeleton } from '@/components/ui/skeleton';

export default function ListBabiesLoading() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Skeleton className="h-14 w-1/2" />
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-52 rounded-xl" />
      ))}
    </div>
  );
}
