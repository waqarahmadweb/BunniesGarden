import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import {
  ArrowIcon,
  CalendarIcon,
  ChatIcon,
  HeartIcon,
  HomeIcon,
  LeafIcon,
} from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { whatsappLink } from '@/lib/whatsapp';
import { siteSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('AboutPage');
  return { title: t('title'), description: t('intro') };
}

const raised = [
  { key: 'home', Icon: HomeIcon, tint: 'bg-meadow' },
  { key: 'handled', Icon: HeartIcon, tint: 'bg-blush' },
  { key: 'food', Icon: LeafIcon, tint: 'bg-hay' },
  { key: 'age', Icon: CalendarIcon, tint: 'bg-sky' },
] as const;

export default async function AboutPage() {
  const t = await getTranslations('AboutPage');
  const contact = await siteSettings();
  const tHeader = await getTranslations('Header');
  const tHome = await getTranslations('Home');

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />

      {/* The story, beside a picture of the rabbits at home */}
      <section className="mx-auto grid max-w-(--container-page) items-center gap-10 px-6 py-12 lg:grid-cols-2">
        <div className="reveal flex flex-col gap-4">
          <h2 className="font-display text-h1">{t('storyTitle')}</h2>
          <p className="text-body text-muted">{t('story1')}</p>
          <p className="text-body text-muted">{t('story2')}</p>
        </div>
        <div className="reveal">
          <div className="relative grid aspect-4/3 grid-cols-3 items-end gap-2 overflow-hidden rounded-xl bg-meadow px-6 pt-10 pb-6 shadow-pop">
            <RabbitArt
              coat="#e3a868"
              lop
              className="motion-safe:animate-float"
            />
            <RabbitArt coat="#f4f1ec" className="-translate-y-4" />
            <RabbitArt coat="#7a5543" className="motion-safe:animate-float" />
          </div>
        </div>
      </section>

      {/* How they are raised */}
      <section className="mx-auto max-w-(--container-page) px-6 py-12">
        <h2 className="reveal mb-8 font-display text-h1">{t('raisedTitle')}</h2>
        <ul className="grid gap-6 sm:grid-cols-2">
          {raised.map(({ key, Icon, tint }) => (
            <li
              key={key}
              className="reveal flex gap-4 rounded-xl bg-card p-6 shadow-card"
            >
              <span
                className={`grid size-14 shrink-0 place-items-center rounded-full text-brand ${tint}`}
              >
                <Icon className="size-7" />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-display text-h3">
                  {t(`raised.${key}.title`)}
                </h3>
                <p className="text-body text-muted">
                  {t(`raised.${key}.text`)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Help after they go home */}
      <section className="mx-auto max-w-(--container-page) px-6 pt-8 pb-20">
        <div className="reveal flex flex-col items-start gap-5 rounded-xl bg-brand p-8 text-white lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="flex max-w-xl flex-col gap-2">
            <h2 className="font-display text-h2">{t('helpTitle')}</h2>
            <p className="text-body">{t('helpText')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/rabbits"
              className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 text-body font-bold text-brand transition-[gap] duration-(--duration-base) hover:gap-3"
            >
              {t('cta')}
              <ArrowIcon className="size-5" />
            </Link>
            <a
              href={whatsappLink(
                contact.whatsapp,
                tHome('whatsappMessage', { brand: site.name }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={tHeader('whatsapp')}
              className="grid size-12 place-items-center rounded-full bg-whatsapp text-white"
            >
              <ChatIcon className="size-6" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
