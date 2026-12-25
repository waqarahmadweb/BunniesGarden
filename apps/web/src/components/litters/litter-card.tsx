import { useFormatter, useTranslations } from 'next-intl';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import type { ShopUpcoming } from '@/lib/shop';
import { LitterSexes } from './litter-sexes';

// A litter on the way. The whole card opens its page.
export function LitterCard({ litter }: { litter: ShopUpcoming }) {
  const t = useTranslations('Home');
  const format = useFormatter();

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card transition duration-(--duration-base) hover:-translate-y-1 hover:shadow-pop sm:flex-row">
      <div className="relative h-56 shrink-0 bg-meadow p-6 sm:h-auto sm:min-h-56 sm:w-2/5">
        <RabbitPicture
          photos={litter.photos}
          coat={litter.coat}
          lop={litter.lop}
          alt={litter.breedName}
          sizes="(min-width: 640px) 16rem, 100vw"
          artClassName="mx-auto h-full max-w-full motion-safe:group-hover:animate-hop"
        />
        <span className="absolute start-3 top-3 rounded-full bg-ink px-3 py-1 text-tiny font-bold text-white">
          {litter.readyNow
            ? t('upcoming.readyNow')
            : t('upcoming.readyIn', { time: t('duration', litter.readyIn) })}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-h2">
            <Link
              href={`/coming-soon/${litter.slug}`}
              className="after:absolute after:inset-0 after:rounded-xl"
            >
              {litter.breedName}
            </Link>
          </h3>
          <p className="text-small font-bold text-brand">
            {t('upcoming.babies', { count: litter.count })}
          </p>
        </div>
        <LitterSexes males={litter.males} females={litter.females} />
        {litter.note && (
          <p className="line-clamp-3 text-body text-muted">{litter.note}</p>
        )}
        <p className="self-start rounded-full bg-accent-soft px-3 py-1 text-small font-bold">
          {t('upcoming.readyOn', {
            date: format.dateTime(new Date(litter.readyDate), 'long'),
          })}
        </p>
        <p className="mt-auto inline-flex items-center gap-1 text-small font-bold text-brand">
          {t('rabbit.details')}
          <ArrowIcon className="size-4" />
        </p>
      </div>
    </article>
  );
}
