import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { RabbitBrowser } from '@/components/rabbits/rabbit-browser';
import { shopData } from '@/lib/demo/shop';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('RabbitsPage');
  return { title: t('title'), description: t('intro') };
}

export default async function RabbitsPage() {
  const t = await getTranslations('RabbitsPage');
  const { rabbits } = await shopData(await getLocale());

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />
      <section className="mx-auto max-w-(--container-page) px-6 pt-4 pb-20">
        <RabbitBrowser rabbits={rabbits} />
      </section>
    </>
  );
}
