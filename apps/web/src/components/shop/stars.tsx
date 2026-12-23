import { useTranslations } from 'next-intl';
import { StarIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

export function Stars({ count }: { count: number }) {
  const t = useTranslations('Reviews');
  return (
    <span
      role="img"
      aria-label={t('stars', { count })}
      className="flex gap-0.5 text-accent"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={cn('size-5', star <= count && 'fill-current')}
        />
      ))}
    </span>
  );
}
