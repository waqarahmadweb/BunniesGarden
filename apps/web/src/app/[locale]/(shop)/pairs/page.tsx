import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { PairBuilder } from '@/components/pairs/pair-builder';
import { ReadyPairs } from '@/components/pairs/ready-pairs';
import { HeartIcon } from '@/components/ui/icons';
import { shopData } from '@/lib/shop';
import { siteSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('PairsPage');
  return { title: t('title'), description: t('intro') };
}

export default async function PairsPage() {
  const t = await getTranslations('PairsPage');
  const tHome = await getTranslations('Home');
  const { forSale, pairs } = await shopData(await getLocale());

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} edge="fill-hay">
        {/* The builder sits below every ready-made pair. */}
        <a
          href="#build"
          className="intro-2 inline-flex items-center gap-2 self-start rounded-full bg-brand px-6 py-3 text-body font-bold text-white shadow-card transition duration-(--duration-fast) hover:-translate-y-0.5"
        >
          <HeartIcon className="size-5" />
          {tHome('build.title')}
        </a>
      </PageHero>
      <ReadyPairs pairs={pairs} contact={await siteSettings()} />
      <PairBuilder
        rabbits={forSale}
        readyPairs={pairs.map(({ maleId, femaleId, price }) => ({
          maleId,
          femaleId,
          price,
        }))}
      />
    </>
  );
}
