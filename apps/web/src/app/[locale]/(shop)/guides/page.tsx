import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { GuideCard } from '@/components/guides/guide-card';
import { PageHero } from '@/components/layout/page-hero';
import { guidesIn } from '@/lib/demo/guides';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('GuidesPage');
  return { title: t('title'), description: t('intro') };
}

const tints = ['bg-blush', 'bg-sky', 'bg-hay', 'bg-meadow'] as const;

export default async function GuidesPage() {
  const t = await getTranslations('GuidesPage');
  const guides = guidesIn(await getLocale());

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />
      <section className="mx-auto max-w-(--container-page) px-6 pt-4 pb-20">
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((guide, index) => (
            <li key={guide.id} className="reveal">
              <GuideCard guide={guide} tint={tints[index % tints.length]} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
