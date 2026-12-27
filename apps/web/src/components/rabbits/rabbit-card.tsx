import { useFormatter, useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { ShopRabbit } from '@/lib/shop';
import { RabbitPicture } from './rabbit-picture';
import { RegularPrice, SaleBadge } from './regular-price';
import { sexSymbol, sexTint } from './sex';

// A rabbit in a list. The whole card opens the rabbit's page; the rabbit
// does a little hop on hover.
export function RabbitCard({ rabbit }: { rabbit: ShopRabbit }) {
  const t = useTranslations('Home.rabbit');
  const format = useFormatter();

  return (
    <Link
      href={`/rabbits/${rabbit.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card transition duration-(--duration-base) hover:-translate-y-1 hover:shadow-pop"
    >
      <div
        // Upright, like the photos: they are taken on a phone. Without a set
        // width, Safari on iPhone makes it wider without end.
        className={cn(
          'relative aspect-4/5 min-h-0 w-full px-10 pt-12 pb-4',
          sexTint[rabbit.sex],
        )}
      >
        <RabbitPicture
          photos={rabbit.photos}
          coat={rabbit.coat}
          lop={rabbit.lop}
          alt={rabbit.name}
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          artClassName="mx-auto h-full max-w-full motion-safe:group-hover:animate-hop"
        />
        <span className="absolute start-4 top-4 rounded-full bg-card px-3 py-1 text-tiny font-bold">
          {sexSymbol[rabbit.sex]}{' '}
          {rabbit.sex === 'male' ? t('male') : t('female')}
        </span>
        {rabbit.status === 'for_sale' && (
          <SaleBadge
            rabbit={rabbit}
            className="absolute end-4 top-4 text-tiny"
          />
        )}
        {rabbit.status === 'reserved' && (
          <span className="absolute end-4 top-4 rounded-full bg-ink px-3 py-1 text-tiny font-bold text-white">
            {t('reserved')}
          </span>
        )}
        {rabbit.status === 'for_sale' && rabbit.pairOnly && (
          <span className="absolute start-4 bottom-4 rounded-full bg-accent-soft px-3 py-1 text-tiny font-bold">
            {t('pairOnly')}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-h2">{rabbit.name}</h3>
            <p className="text-small text-muted">{rabbit.breedName}</p>
          </div>
          <p className="flex flex-col items-end font-display text-h3 whitespace-nowrap text-brand">
            {format.number(rabbit.price, 'money')}
            <RegularPrice
              rabbit={rabbit}
              className="font-sans text-small font-normal"
            />
          </p>
        </div>

        <dl className="flex flex-wrap gap-2 text-small">
          <div className="flex items-center gap-2 rounded-full bg-chip px-3 py-1">
            <dt className="sr-only">{t('color')}</dt>
            {/* The coat's own colour as a swatch beside its name */}
            <span
              aria-hidden
              style={{ backgroundColor: rabbit.coat }}
              className="size-3 rounded-full ring-1 ring-ink/20"
            />
            <dd>{rabbit.color}</dd>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-chip px-3 py-1">
            <dt className="sr-only">{t('ageLabel')}</dt>
            <dd>{t('age', rabbit.age)}</dd>
          </div>
          {rabbit.left > 1 && (
            <div className="rounded-full bg-brand-soft px-3 py-1 font-bold text-brand">
              <dt className="sr-only">{t('leftLabel')}</dt>
              <dd>{t('left', { count: rabbit.left })}</dd>
            </div>
          )}
        </dl>

        <span className="mt-auto inline-flex items-center gap-1 text-small font-bold text-brand transition-[gap] duration-(--duration-base) group-hover:gap-2">
          {t('details')}
          <ArrowIcon className="size-4" />
        </span>
      </div>
    </Link>
  );
}
