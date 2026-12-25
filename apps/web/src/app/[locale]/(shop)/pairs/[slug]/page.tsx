import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';
import { PairCover } from '@/components/pairs/pair-cover';
import { PhotoGallery } from '@/components/rabbits/photo-gallery';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { RegularPrice } from '@/components/rabbits/regular-price';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { DeliveryInfo } from '@/components/shop/delivery-info';
import { FreeGifts } from '@/components/shop/free-gifts';
import { OrderBar } from '@/components/shop/order-bar';
import { ProductData } from '@/components/shop/product-data';
import { ShareButton } from '@/components/shop/share-button';
import { ArrowIcon, ChatIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { customPair, shopData, shopSlugs } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';
import { siteSettings } from '@/lib/settings';
import { shareMetadata } from '@/lib/seo';

// Every pair's page is built ahead of time.
export async function generateStaticParams() {
  return shopSlugs('pair');
}

async function findPair(slug: string) {
  const data = await shopData((await rootLocale()) as Locale);
  // A ready-made pair, or any two put together ("leo--luna").
  const pair =
    data.pairs.find((p) => p.slug === slug) ?? customPair(data, slug);
  if (!pair) notFound();
  return { pair, data };
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/pairs/[slug]'>): Promise<Metadata> {
  const { pair } = await findPair((await params).slug);
  return {
    ...shareMetadata(
      (await rootLocale()) as Locale,
      `${pair.male.name} + ${pair.female.name}`,
      pair.about,
      // The pair's own photo, else one of the two.
      [...pair.photos, ...pair.male.photos, ...pair.female.photos],
    ),
    // Every mix has an address: only the shop's own pairs go in search.
    ...(pair.custom && { robots: { index: false } }),
  };
}

// One pair, ready-made or put together by hand: the two together, each one on its own, and what the
// pair costs against buying them one by one.
export default async function PairPage({
  params,
}: PageProps<'/[locale]/pairs/[slug]'>) {
  const { pair, data } = await findPair((await params).slug);
  const t = await getTranslations('PairPage');
  const contact = await siteSettings();
  const tHome = await getTranslations('Home');
  const tHeader = await getTranslations('Header');
  const tRabbit = await getTranslations('Rabbit');
  const format = await getFormatter();
  const money = (value: number) => format.number(value, 'money');
  const names = `${pair.male.name} ${tHome('ready.and')} ${pair.female.name}`;
  const ask = whatsappLink(
    contact.whatsapp,
    pair.custom
      ? tHome('build.message', {
          brand: site.name,
          boy: pair.male.name,
          girl: pair.female.name,
          total: money(pair.price),
        })
      : tHome('ready.askMessage', {
          brand: site.name,
          boy: pair.male.name,
          girl: pair.female.name,
          price: money(pair.price),
        }),
    { path: `/pairs/${pair.slug}`, locale: await getLocale() },
  );
  const order = pair.custom
    ? `/order?boy=${pair.male.slug}&girl=${pair.female.slug}`
    : `/order?pair=${pair.id}`;
  const others = data.pairs.filter((p) => p.id !== pair.id);
  const sexLabel = (sex: 'male' | 'female') =>
    sex === 'male' ? tHome('rabbit.male') : tHome('rabbit.female');

  return (
    <div className="font-sans">
      {!pair.custom && (
        <ProductData
          name={`${pair.male.name} + ${pair.female.name}`}
          description={pair.about}
          path={`/pairs/${pair.slug}`}
          price={pair.price}
          status="for_sale"
          photos={pair.photos}
        />
      )}
      <section className="bg-meadow">
        <div className="mx-auto max-w-(--container-page) px-6 pt-8 pb-16">
          <Link
            href="/pairs"
            className="group mb-3 inline-flex min-h-11 items-center gap-2 text-small font-bold text-brand"
          >
            <ArrowIcon className="size-4 rotate-180 transition-transform duration-(--duration-base) group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
            {t('back')}
          </Link>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
            <div className="intro-0">
              <PhotoGallery
                photos={pair.photos}
                alt={names}
                tint="bg-card"
                fallback={
                  <div className="absolute inset-0">
                    <PairCover
                      pair={pair}
                      alt={names}
                      sizes="(min-width: 1024px) 36rem, 100vw"
                      fill
                    />
                  </div>
                }
              />
            </div>

            <div className="flex flex-col gap-6">
              <div className="intro-1">
                <p className="self-start text-body font-bold text-brand">
                  {pair.custom ? t('custom') : tHome('ready.title')}
                </p>
                <h1 className="font-display text-display">{names}</h1>
                <p className="mt-2 text-body text-muted">
                  {pair.custom ? t('customText') : pair.about}
                </p>
              </div>

              <div className="intro-2 flex flex-wrap items-end gap-4">
                <p className="font-display text-display text-brand">
                  {money(pair.price)}
                </p>
                {pair.saving > 0 && (
                  <div className="flex flex-col items-start gap-2 pb-2">
                    <p className="text-small text-muted line-through">
                      {pair.hasOwnPrice
                        ? tHome('ready.separately', {
                            amount: money(pair.before),
                          })
                        : money(pair.before)}
                    </p>
                    <p className="rounded-full bg-accent-soft px-4 py-1 text-body font-bold">
                      {tHome('ready.save', { amount: money(pair.saving) })}
                    </p>
                  </div>
                )}
              </div>

              <FreeGifts pair />

              <div className="intro-3 flex flex-wrap items-center gap-3">
                <Link
                  href={order}
                  className="hidden lg:inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body font-bold transition duration-(--duration-fast) hover:-translate-y-0.5 bg-brand text-white shadow-card"
                >
                  {t('order')}
                </Link>
                <a
                  href={ask}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('ask')}
                  className="max-lg:hidden inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body font-bold transition duration-(--duration-fast) hover:-translate-y-0.5 bg-whatsapp text-white shadow-card"
                >
                  <ChatIcon className="size-4" />
                  {tHeader('whatsapp')}
                </a>
                <ShareButton title={names} />
              </div>

              <DeliveryInfo />
            </div>
          </div>
        </div>
      </section>

      {/* Each rabbit on its own */}
      <section className="mx-auto max-w-(--container-page) px-6 py-16">
        <h2 className="reveal mb-8 font-display text-h1">{t('meet')}</h2>
        <ul className="grid gap-6 md:grid-cols-2">
          {[pair.male, pair.female].map((rabbit) => (
            <li key={rabbit.id} className="reveal">
              <article className="group relative flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card transition duration-(--duration-base) hover:-translate-y-1 hover:shadow-pop">
                <div
                  className={cn(
                    'relative aspect-4/5 min-h-0 w-full px-10 pt-8 pb-4',
                    sexTint[rabbit.sex],
                  )}
                >
                  <RabbitPicture
                    photos={rabbit.photos}
                    coat={rabbit.coat}
                    lop={rabbit.lop}
                    alt={rabbit.name}
                    sizes="(min-width: 768px) 36rem, 100vw"
                    artClassName="mx-auto h-full max-w-full motion-safe:group-hover:animate-hop"
                  />
                  <span className="absolute start-4 top-4 rounded-full bg-card px-3 py-1 text-small font-bold">
                    {sexSymbol[rabbit.sex]} {sexLabel(rabbit.sex)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-4 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-h2">{rabbit.name}</h3>
                    <p className="flex flex-col items-end font-display text-h3 text-muted">
                      {money(rabbit.price)}
                      <RegularPrice
                        rabbit={rabbit}
                        className="font-sans text-small font-normal"
                      />
                    </p>
                  </div>
                  <p className="text-body text-muted">{rabbit.about}</p>
                  <dl className="grid grid-cols-2 gap-3">
                    {(
                      [
                        [tRabbit('breed'), rabbit.breedName],
                        [tRabbit('color'), rabbit.color],
                        [tRabbit('age'), tHome('rabbit.age', rabbit.age)],
                        [
                          tRabbit('born'),
                          format.dateTime(new Date(rabbit.birthDate), 'long'),
                        ],
                      ] as const
                    ).map(([label, value]) => (
                      <div key={label} className="rounded-lg bg-canvas p-3">
                        <dt className="text-tiny text-muted">{label}</dt>
                        <dd className="font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  {/* The link covers the whole card. */}
                  <Link
                    href={`/rabbits/${rabbit.slug}`}
                    className="after:absolute after:inset-0 after:rounded-xl mt-auto inline-flex items-center gap-1 text-body font-bold text-brand transition-[gap] duration-(--duration-base) hover:gap-2"
                  >
                    {t('see', { name: rabbit.name })}
                    <ArrowIcon className="size-4" />
                  </Link>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* The two together, in numbers */}
      <section className="mx-auto max-w-(--container-page) px-6 pb-16">
        <div className="reveal rounded-xl bg-hay p-6 sm:p-8">
          <h2 className="mb-6 font-display text-h2">{t('together')}</h2>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                [t('pairPrice'), money(pair.price), 'text-brand'],
                ...(pair.saving > 0
                  ? ([
                      [
                        pair.hasOwnPrice ? t('separately') : t('normally'),
                        money(pair.before),
                        'line-through text-muted',
                      ],
                      [t('save'), money(pair.saving), 'text-ink'],
                    ] as const)
                  : []),
                [
                  t('ages'),
                  // One line each, so the tile never breaks mid-age.
                  <>
                    <span className="block">
                      ♂ {tHome('duration', pair.male.age)}
                    </span>
                    <span className="block">
                      ♀ {tHome('duration', pair.female.age)}
                    </span>
                  </>,
                  'text-ink',
                ],
              ] as const
            ).map(([label, value, tone]) => (
              <div key={label} className="rounded-lg bg-card p-4 shadow-card">
                <dt className="text-small text-muted">{label}</dt>
                <dd className={cn('font-display text-h3', tone)}>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-small text-muted">
            {t('breeds')}: {pair.male.breedName} · {pair.female.breedName}
          </p>
        </div>
      </section>

      {others.length > 0 && (
        <section className="mx-auto max-w-(--container-page) px-6 pb-20">
          <h2 className="reveal mb-6 font-display text-h2">{t('others')}</h2>
          <ul className="grid gap-6 md:grid-cols-2">
            {others.map((other) => {
              const otherNames = `${other.male.name} ${tHome('ready.and')} ${other.female.name}`;
              return (
                <li key={other.id} className="reveal">
                  <Link
                    href={`/pairs/${other.slug}`}
                    className="group block overflow-hidden rounded-xl bg-card shadow-card transition duration-(--duration-base) hover:-translate-y-1 hover:shadow-pop"
                  >
                    <PairCover
                      pair={other}
                      alt={otherNames}
                      sizes="(min-width: 768px) 36rem, 100vw"
                    />
                    <div className="flex items-center justify-between gap-4 p-5">
                      <p className="font-display text-h3">{otherNames}</p>
                      <p className="font-display text-h3 text-brand">
                        {money(other.price)}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <OrderBar
        name={names}
        detail={money(pair.price)}
        href={order}
        label={tHeader('order')}
        ask={ask}
        askLabel={t('ask')}
      />
    </div>
  );
}
