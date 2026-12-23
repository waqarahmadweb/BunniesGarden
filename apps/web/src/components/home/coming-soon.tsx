import { useTranslations } from 'next-intl';
import { LitterCard } from '@/components/litters/litter-card';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import type { ShopUpcoming } from '@/lib/shop';

// Litters on the way, so buyers can ask to reserve a baby early. The soonest
// four; the rest are on their own page.
export function ComingSoon({ litters }: { litters: ShopUpcoming[] }) {
  const t = useTranslations('Home.upcoming');

  if (litters.length === 0) return null;

  return (
    <section
      id="coming-soon"
      className="mx-auto max-w-(--container-page) scroll-mt-16 px-6 py-16"
    >
      <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="flex max-w-2xl flex-col gap-2">
          <h2 className="font-display text-h1">{t('title')}</h2>
          <p className="text-body text-muted">{t('text')}</p>
        </div>
        <Link
          href="/coming-soon"
          className="inline-flex items-center gap-1 text-body font-bold text-brand transition-[gap] duration-(--duration-base) hover:gap-2"
        >
          {t('all')}
          <ArrowIcon className="size-4" />
        </Link>
      </div>
      <ul className="grid gap-6 lg:grid-cols-2">
        {litters.slice(0, 4).map((litter) => (
          <li key={litter.id} className="reveal">
            <LitterCard litter={litter} />
          </li>
        ))}
      </ul>
    </section>
  );
}
