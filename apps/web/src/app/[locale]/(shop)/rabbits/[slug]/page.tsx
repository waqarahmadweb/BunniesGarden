import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { PhotoGallery } from '@/components/rabbits/photo-gallery';
import { SoldRabbitPage } from '@/components/rabbits/sold-rabbit';
import { DeliveryInfo } from '@/components/shop/delivery-info';
import { FreeGifts } from '@/components/shop/free-gifts';
import { OrderBar } from '@/components/shop/order-bar';
import { ProductData } from '@/components/shop/product-data';
import { ShareButton } from '@/components/shop/share-button';
import { RabbitCard } from '@/components/rabbits/rabbit-card';
import { RegularPrice, SaleBadge } from '@/components/rabbits/regular-price';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import {
  ArrowIcon,
  ChatIcon,
  CheckIcon,
  HeartIcon,
} from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { Locale } from '@/i18n/routing';
import { shopData, shopSlugs, soldRabbit } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';
import { siteSettings } from '@/lib/settings';
import { shareMetadata } from '@/lib/seo';

// Every rabbit's page is built ahead of time.
export async function generateStaticParams() {
  return shopSlugs('rabbit');
}

async function findRabbit(slug: string) {
  const data = await shopData((await rootLocale()) as Locale);
  const rabbit = data.rabbits.find((r) => r.slug === slug);
  // Not in the shop: sold, or never there.
  const sold = rabbit ? null : await soldRabbit(slug);
  if (!rabbit && !sold) notFound();
  return { rabbit, sold, data };
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/rabbits/[slug]'>): Promise<Metadata> {
  const { rabbit, sold } = await findRabbit((await params).slug);
  if (!rabbit) {
    const t = await getTranslations('SoldPage');
    return {
      title: `${sold?.name}, ${t('sold')}`,
      // Search engines should show the rabbits people can still have.
      robots: { index: false },
    };
  }
  return shareMetadata(
    (await rootLocale()) as Locale,
    rabbit.name,
    rabbit.about,
    rabbit.photos,
  );
}

export default async function RabbitPage({
  params,
}: PageProps<'/[locale]/rabbits/[slug]'>) {
  const { rabbit, sold, data } = await findRabbit((await params).slug);
  if (!rabbit) {
    return sold && <SoldRabbitPage rabbit={sold} forSale={data.forSale} />;
  }
  const t = await getTranslations('Rabbit');
  const contact = await siteSettings();
  const tHome = await getTranslations('Home');
  const tHeader = await getTranslations('Header');
  const format = await getFormatter();
  const price = format.number(rabbit.price, 'money');
  const sexLabel =
    rabbit.sex === 'male' ? tHome('rabbit.male') : tHome('rabbit.female');
  const ask = whatsappLink(
    contact.whatsapp,
    t('askMessage', {
      name: rabbit.name,
      breed: rabbit.breedName,
      brand: site.name,
      price,
    }),
    { path: `/rabbits/${rabbit.slug}`, locale: await getLocale() },
  );
  const pair = data.pairs.find(
    (p) => p.maleId === rabbit.id || p.femaleId === rabbit.id,
  );
  const others = data.rabbits.filter((r) => r.id !== rabbit.id).slice(0, 3);

  const facts = [
    [t('breed'), rabbit.breedName],
    [t('color'), rabbit.color],
    [t('sex'), `${sexSymbol[rabbit.sex]} ${sexLabel}`],
    [t('born'), format.dateTime(new Date(rabbit.birthDate), 'long')],
    [t('age'), tHome('rabbit.age', rabbit.age)],
    ...(rabbit.parents.length > 0
      ? [[t('parents'), rabbit.parents.join(' + ')] as const]
      : []),
  ] as const;

  return (
    <div className="font-sans">
      <ProductData
        name={`${rabbit.name}, ${rabbit.breedName}`}
        description={rabbit.about}
        path={`/rabbits/${rabbit.slug}`}
        price={rabbit.price}
        status={rabbit.status === 'reserved' ? 'reserved' : 'for_sale'}
        photos={rabbit.photos}
      />
      <section className="bg-meadow">
        <div className="mx-auto max-w-(--container-page) px-6 pt-8 pb-16">
          <Link
            href="/rabbits"
            className="group mb-3 inline-flex min-h-11 items-center gap-2 text-small font-bold text-brand"
          >
            <ArrowIcon className="size-4 rotate-180 transition-transform duration-(--duration-base) group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
            {t('back')}
          </Link>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
            {/* The rabbit, big */}
            <div className="intro-0">
              <PhotoGallery
                photos={rabbit.photos}
                alt={rabbit.name}
                tint={sexTint[rabbit.sex]}
                fallback={
                  <RabbitArt
                    coat={rabbit.coat}
                    lop={rabbit.lop}
                    className="w-3/4 motion-safe:animate-float"
                  />
                }
              />
            </div>

            {/* The details */}
            <div className="flex flex-col gap-6">
              <div className="intro-1">
                <p className="text-body font-bold text-brand">
                  {rabbit.breedName}
                </p>
                <h1 className="font-display text-display">{rabbit.name}</h1>
                {rabbit.status === 'reserved' && (
                  <p className="mt-2 inline-block rounded-full bg-ink px-4 py-1 text-small font-bold text-white">
                    {tHome('rabbit.reserved')}
                  </p>
                )}
                <p className="mt-2 text-body text-muted">{rabbit.about}</p>
              </div>

              <div className="intro-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="font-display text-display text-brand">{price}</p>
                <RegularPrice rabbit={rabbit} className="text-h3" />
                {rabbit.status === 'for_sale' && (
                  <SaleBadge rabbit={rabbit} className="text-small" />
                )}
                {rabbit.left > 1 && (
                  <p className="rounded-full bg-card px-4 py-1 text-small font-bold text-brand shadow-card">
                    {tHome('rabbit.left', { count: rabbit.left })}
                  </p>
                )}
              </div>

              <FreeGifts />

              <dl className="intro-3 grid grid-cols-2 gap-3">
                {facts.map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg bg-card p-4 shadow-card last:odd:col-span-2"
                  >
                    <dt className="text-tiny text-muted">{label}</dt>
                    <dd className="flex items-center gap-2 font-display text-h3">
                      {label === t('color') && (
                        <span
                          aria-hidden
                          style={{ backgroundColor: rabbit.coat }}
                          className="size-4 rounded-full ring-1 ring-ink/20"
                        />
                      )}
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              {rabbit.health.length > 0 && (
                <ul className="flex flex-wrap gap-2 text-small font-bold">
                  {rabbit.health.map((fact) => (
                    <li
                      key={fact}
                      className="inline-flex items-center gap-1.5 rounded-full bg-card px-4 py-2 text-brand shadow-card"
                    >
                      <CheckIcon className="size-4" />
                      {t(`health.${fact}`)}
                    </li>
                  ))}
                </ul>
              )}

              {/* One compact row: order first, then WhatsApp and pairing. On
                  phones the first two are in the bar at the bottom */}
              <div className="intro-4 flex flex-wrap items-center gap-3">
                {/* A reserved rabbit can only be asked about, not ordered or paired. */}
                {rabbit.status === 'for_sale' && (
                  <>
                    <Link
                      href={`/order?rabbit=${rabbit.slug}`}
                      className="hidden lg:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body font-bold transition duration-(--duration-fast) hover:-translate-y-0.5 bg-brand text-white shadow-card"
                    >
                      {t('order', { name: rabbit.name })}
                    </Link>
                  </>
                )}
                <a
                  href={ask}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('ask', { name: rabbit.name })}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body font-bold transition duration-(--duration-fast) hover:-translate-y-0.5 bg-whatsapp text-white shadow-card',
                    // On phones it is in the bar, which a reserved one lacks.
                    rabbit.status === 'for_sale' && 'max-lg:hidden',
                  )}
                >
                  <ChatIcon className="size-4" />
                  {tHeader('whatsapp')}
                </a>
                {rabbit.status === 'for_sale' && (
                  <Link
                    href={`/pairs?pick=${rabbit.slug}#build`}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body font-bold transition duration-(--duration-fast) hover:-translate-y-0.5 bg-card text-brand ring-1 ring-border"
                  >
                    <HeartIcon className="size-4" />
                    {t('pair', { name: rabbit.name })}
                  </Link>
                )}
                <ShareButton title={rabbit.name} />
              </div>

              <DeliveryInfo />

              {pair && (
                <Link
                  href={`/pairs/${pair.slug}`}
                  className="intro-5 flex items-center gap-4 rounded-xl bg-hay p-4 transition-transform duration-(--duration-base) hover:-translate-y-0.5"
                >
                  <span className="flex shrink-0">
                    <RabbitArt
                      coat={pair.male.coat}
                      lop={pair.male.lop}
                      className="size-12"
                    />
                    <RabbitArt
                      coat={pair.female.coat}
                      lop={pair.female.lop}
                      className="size-12"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-small font-bold">
                      {t('inPair', { name: rabbit.name })}
                    </span>
                    <span className="block text-small text-muted">
                      <bdi>{pair.male.name}</bdi> {tHome('ready.and')}{' '}
                      <bdi>{pair.female.name}</bdi> ·{' '}
                      <bdi>{format.number(pair.price, 'money')}</bdi>
                      {pair.saving > 0 && (
                        <>
                          {' · '}
                          {tHome('ready.save', {
                            amount: format.number(pair.saving, 'money'),
                          })}
                        </>
                      )}
                    </span>
                  </span>
                  <ArrowIcon className="size-5 shrink-0 text-brand" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-(--container-page) px-6 py-16">
        <h2 className="reveal mb-8 font-display text-h2">{t('others')}</h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((other) => (
            <li key={other.id} className="reveal">
              <RabbitCard rabbit={other} />
            </li>
          ))}
        </ul>
      </section>

      {rabbit.status === 'for_sale' && (
        <OrderBar
          name={rabbit.name}
          detail={price}
          href={`/order?rabbit=${rabbit.slug}`}
          label={tHeader('order')}
          ask={ask}
          askLabel={t('ask', { name: rabbit.name })}
        />
      )}
    </div>
  );
}
