import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { PairBuilder } from '@/components/pairs/pair-builder';
import { ReadyPairs } from '@/components/pairs/ready-pairs';
import { shopData } from '@/lib/shop';
import { siteSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('PairsPage');
  return { title: t('title'), description: t('intro') };
}

export default async function PairsPage() {
  const t = await getTranslations('PairsPage');
  const { forSale, pairs } = await shopData(await getLocale());

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} edge="fill-hay" />
      <ReadyPairs pairs={pairs} contact={await siteSettings()} />
      <PairBuilder
        rabbits={forSale}
        readyPairs={pairs.map(({ maleId, femaleId, price, saving }) => ({
          maleId,
          femaleId,
          price,
          saving,
        }))}
      />
    </>
  );
}
