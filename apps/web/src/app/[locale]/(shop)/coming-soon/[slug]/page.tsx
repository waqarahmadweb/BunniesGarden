import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { LitterCard } from '@/components/litters/litter-card';
import { LitterSexes } from '@/components/litters/litter-sexes';
import { PhotoGallery } from '@/components/rabbits/photo-gallery';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { DeliveryInfo } from '@/components/shop/delivery-info';
import { ShareButton } from '@/components/shop/share-button';
import { ArrowIcon, ChatIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { shareMetadata } from '@/lib/seo';
import { siteSettings } from '@/lib/settings';
import { litterCode, shopData, shopSlugs } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';

// Every litter's page is built ahead of time.
export async function generateStaticParams() {
  return shopSlugs('litter');
}

async function findLitter(slug: string) {
  const { upcoming } = await shopData((await rootLocale()) as Locale);
  // By the code at the end, so old links still work when the breed changes.
  const litter = upcoming.find((item) => slug.endsWith(litterCode(item.id)));
  if (!litter) notFound();
  return { litter, upcoming };
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/coming-soon/[slug]'>): Promise<Metadata> {
  const { litter } = await findLitter((await params).slug);
  const t = await getTranslations('ComingSoonPage');
  return shareMetadata(
    (await rootLocale()) as Locale,
    t('litter', { breed: litter.breedName }),
    litter.note || t('intro'),
    litter.photos,
  );
}

// One litter on the way: photos, how many, when they are ready, and a way to
// ask for one early.
export default async function LitterPage({
  params,
}: PageProps<'/[locale]/coming-soon/[slug]'>) {
  const { litter, upcoming } = await findLitter((await params).slug);
  const t = await getTranslations('ComingSoonPage');
  const tHome = await getTranslations('Home');
  const tRabbit = await getTranslations('Rabbit');
  const contact = await siteSettings();
  const format = await getFormatter();
  const day = (value: string) => format.dateTime(new Date(value), 'long');
  const others = upcoming.filter((item) => item.id !== litter.id).slice(0, 2);
  const reserve = whatsappLink(
    contact.whatsapp,
    tHome('upcoming.reserveMessage', {
      breed: litter.breedName,
      date: day(litter.readyDate),
      brand: site.name,
    }),
    { path: `/coming-soon/${litter.slug}`, locale: await getLocale() },
  );
  const facts = [
    [tRabbit('born'), day(litter.birthDate)],
    [tRabbit('age'), tHome('rabbit.age', litter.age)],
    [t('ready'), day(litter.readyDate)],
    ...(litter.parents.length > 0
      ? [[tRabbit('parents'), litter.parents.join(' + ')] as const]
      : []),
  ] as const;

  return (
    <div className="font-sans">
      <section className="bg-meadow">
        <div className="mx-auto max-w-(--container-page) px-6 pt-8 pb-16">
          <Link
            href="/coming-soon"
            className="mb-3 inline-flex min-h-11 items-center gap-2 text-small font-bold text-brand"
          >
            <ArrowIcon className="size-4 rotate-180" />
            {t('back')}
          </Link>

          <div className="grid items-start gap-10 lg:grid-cols-2">
            <div className="intro-0 min-w-0">
              <PhotoGallery
                photos={litter.photos}
                alt={litter.breedName}
                tint="bg-hay"
                fallback={
                  <RabbitArt
                    coat={litter.coat}
                    lop={litter.lop}
                    className="w-3/4 motion-safe:animate-float"
                  />
                }
              />
            </div>

            <div className="flex min-w-0 flex-col gap-6">
              <div className="intro-1 flex flex-col items-start gap-2">
                <p className="rounded-full bg-ink px-4 py-1 text-small font-bold text-white">
                  {litter.readyNow
                    ? tHome('upcoming.readyNow')
                    : tHome('upcoming.readyIn', {
                        time: tHome('duration', litter.readyIn),
                      })}
                </p>
                <h1 className="font-display text-display">
                  {litter.breedName}
                </h1>
                <p className="font-display text-h2 text-brand">
                  {tHome('upcoming.babies', { count: litter.count })}
                </p>
              </div>
              <LitterSexes males={litter.males} females={litter.females} />
              {litter.note && (
                <p className="text-body whitespace-pre-line text-muted">
                  {litter.note}
                </p>
              )}

              <dl className="intro-2 grid grid-cols-2 gap-3">
                {facts.map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-card p-4 shadow-card last:odd:col-span-2"
                  >
                    <dt className="text-tiny text-muted">{label}</dt>
                    <dd className="font-display text-h3">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="intro-3 flex flex-col items-start gap-2">
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/order?litter=${litter.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-body font-bold text-white shadow-card transition duration-(--duration-fast) hover:-translate-y-0.5"
                  >
                    {t('order')}
                  </Link>
                  <a
                    href={reserve}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-body font-bold text-white shadow-card transition duration-(--duration-fast) hover:-translate-y-0.5"
                  >
                    <ChatIcon className="size-5" />
                    {tHome('upcoming.reserve')}
                  </a>
                  <ShareButton title={litter.breedName} />
                </div>
                <p className="text-small text-muted">{t('how')}</p>
              </div>
              <DeliveryInfo />
            </div>
          </div>
        </div>
      </section>

      {others.length > 0 && (
        <section className="mx-auto max-w-(--container-page) px-6 py-16">
          <h2 className="reveal mb-8 font-display text-h2">{t('others')}</h2>
          <ul className="grid gap-6 lg:grid-cols-2">
            {others.map((other) => (
              <li key={other.id} className="reveal">
                <LitterCard litter={other} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
