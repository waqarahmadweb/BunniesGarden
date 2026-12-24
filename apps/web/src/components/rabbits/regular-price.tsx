import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

type Priced = { price: number; regularPrice: number | null };

// The normal price crossed out, beside a sale price. Nothing without a sale.
export function RegularPrice({
  rabbit,
  className = 'text-small',
}: {
  rabbit: Priced;
  className?: string;
}) {
  const t = useTranslations('Home.rabbit');
  const format = useFormatter();
  if (rabbit.regularPrice === null) return null;
  return (
    <span className={cn('whitespace-nowrap text-muted', className)}>
      <span className="sr-only">{t('regularPrice')} </span>
      <s>{format.number(rabbit.regularPrice, 'money')}</s>
    </span>
  );
}

// "15% off", on a rabbit that is on sale.
export function SaleBadge({
  rabbit,
  className = 'text-tiny',
}: {
  rabbit: Priced;
  className?: string;
}) {
  const t = useTranslations('Home.rabbit');
  if (rabbit.regularPrice === null) return null;
  const percent = Math.max(
    1,
    Math.round((1 - rabbit.price / rabbit.regularPrice) * 100),
  );
  return (
    <span
      className={cn(
        'rounded-full bg-error px-3 py-1 font-bold text-white',
        className,
      )}
    >
      {t('off', { percent })}
    </span>
  );
}
