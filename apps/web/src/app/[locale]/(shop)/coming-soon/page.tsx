import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { LitterCard } from '@/components/litters/litter-card';
import { PageHero } from '@/components/layout/page-hero';
import { BreedAlertForm } from '@/components/shop/breed-alert-form';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { shopData } from '@/lib/shop';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ComingSoonPage');
  return { title: t('title'), description: t('intro') };
}

export default async function ComingSoonPage() {
  const t = await getTranslations('ComingSoonPage');
  const { upcoming } = await shopData(await getLocale());

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />
      <section className="mx-auto max-w-(--container-page) px-6 pt-4 pb-20">
        {upcoming.length === 0 ? (
          <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-8 shadow-card">
            <p className="text-body text-muted">{t('empty')}</p>
            <Link
              href="/rabbits"
              className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-body font-bold text-white"
            >
              {t('seeRabbits')}
              <ArrowIcon className="size-5" />
            </Link>
          </div>
        ) : (
          <ul className="grid gap-6 lg:grid-cols-2">
            {upcoming.map((litter) => (
              <li key={litter.id} className="reveal">
                <LitterCard litter={litter} />
              </li>
            ))}
          </ul>
        )}
        <div className="mt-12">
          <BreedAlertForm />
        </div>
      </section>
    </>
  );
}
