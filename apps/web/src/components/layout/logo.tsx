import { cn } from '@/lib/cn';
import { logoSvg, pagePalette } from '@/lib/logo';

// Our own drawing, never visitor text, so writing it in directly is safe.
const markup = { __html: logoSvg(pagePalette) };

// The round logo mark. Decorative: the brand name sits next to it.
export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('block shrink-0 [&>svg]:size-full', className)}
      dangerouslySetInnerHTML={markup}
    />
  );
}
