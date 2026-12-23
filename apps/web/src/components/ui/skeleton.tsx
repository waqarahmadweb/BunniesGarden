import { cn } from '@/lib/cn';

// A grey shape in the place of content that is still loading.
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn('rounded-lg bg-chip motion-safe:animate-pulse', className)}
    />
  );
}
