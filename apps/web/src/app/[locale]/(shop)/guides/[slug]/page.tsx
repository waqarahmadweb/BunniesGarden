import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { GuideCard } from '@/components/guides/guide-card';
import { PhotoGallery } from '@/components/rabbits/photo-gallery';
import { ArrowIcon, ChatIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { guidesIn, shopSlugs } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';
import { siteSettings } from '@/lib/settings';

// Every guide is built ahead of time.
export async function generateStaticParams() {
  return shopSlugs('guide');
}

async function findGuide(slug: string) {
  const guides = await guidesIn((await rootLocale()) as Locale);
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  return { guide, others: guides.filter((g) => g.id !== guide.id) };
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/guides/[slug]'>): Promise<Metadata> {
  const { guide } = await findGuide((await params).slug);
  return { title: guide.title, description: guide.summary };
}

const tints = ['bg-sky', 'bg-hay', 'bg-blush'] as const;

export default async function GuidePage({
  params,
}: PageProps<'/[locale]/guides/[slug]'>) {
  const { guide, others } = await findGuide((await params).slug);
  const t = await getTranslations('GuidePage');
  const contact = await siteSettings();
  const tCare = await getTranslations('Home.care');
  const tHeader = await getTranslations('Header');
  const ask = whatsappLink(
    contact.whatsapp,
    t('askMessage', { title: guide.title, brand: site.name }),
  );

  return (
    <article className="font-sans">
      <header className="bg-meadow">
        <div className="mx-auto flex max-w-(--container-prose) flex-col gap-4 px-6 pt-8 pb-12">
          <Link
            href="/guides"
            className="group inline-flex min-h-11 items-center gap-2 self-start text-small font-bold text-brand"
          >
            <ArrowIcon className="size-4 rotate-180 transition-transform duration-(--duration-base) group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
            {t('back')}
          </Link>
          <p className="intro-0 text-small font-bold text-muted">
            {tCare('minutes', { minutes: guide.minutes })}
          </p>
          <h1 className="intro-1 font-display text-display">{guide.title}</h1>
          <p className="intro-2 text-body text-muted">{guide.summary}</p>
        </div>
      </header>

      <div className="mx-auto flex max-w-(--container-prose) flex-col gap-10 px-6 py-12">
        {guide.videoId && (
          <div className="reveal relative aspect-video overflow-hidden rounded-xl bg-ink shadow-pop">
            {/* youtube-nocookie: no tracking cookies until the visitor presses play */}
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${guide.videoId}`}
              title={t('videoTitle', { title: guide.title })}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          </div>
        )}

        {guide.photos.length > 0 && (
          <div className="reveal mx-auto w-full max-w-lg">
            <PhotoGallery
              photos={guide.photos}
              alt={guide.title}
              tint="bg-card"
              fallback={null}
            />
          </div>
        )}

        {guide.sections.map((section) => (
          <section key={section.heading} className="reveal flex flex-col gap-3">
            <h2 className="font-display text-h2">{section.heading}</h2>
            {/* Lists are written one thing per line. */}
            <p className="text-body whitespace-pre-line text-muted">
              {section.text}
            </p>
          </section>
        ))}

        <aside className="reveal flex flex-col items-start gap-4 rounded-xl bg-brand-soft p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-h3">{t('askTitle')}</h2>
            <p className="text-body text-muted">{t('askText')}</p>
          </div>
          <a
            href={ask}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-body font-bold text-white"
          >
            <ChatIcon className="size-5" />
            {tHeader('whatsapp')}
          </a>
        </aside>
      </div>

      {others.length > 0 && (
        <section className="mx-auto max-w-(--container-page) px-6 pb-20">
          <h2 className="reveal mb-6 font-display text-h2">{t('more')}</h2>
          <ul className="grid gap-6 md:grid-cols-2">
            {others.map((other, index) => (
              <li key={other.id} className="reveal">
                <GuideCard guide={other} tint={tints[index % tints.length]} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}
