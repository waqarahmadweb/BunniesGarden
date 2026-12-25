import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { GuideCard } from '@/components/guides/guide-card';
import { PairCover } from '@/components/pairs/pair-cover';
import { ReadyPairs } from '@/components/pairs/ready-pairs';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { RabbitCard } from '@/components/rabbits/rabbit-card';
import { FreeGiftsBand } from '@/components/shop/free-gifts';
import { Reviews } from '@/components/shop/reviews';
import { coats } from '@/config/coats';
import { ComingSoon } from './coming-soon';
import {
  ArrowIcon,
  CalendarIcon,
  ChatIcon,
  HeartIcon,
  HomeIcon,
} from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { shopData, shopReviews } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';
import { siteSettings } from '@/lib/settings';

// The home page, in the picked Soft and Friendly style. The rabbits come
// first, then ready-made pairs (the best price), then making your own pair.
const guideTints = ['bg-blush', 'bg-sky', 'bg-hay'] as const;

export async function Home() {
  const t = await getTranslations('Home');
  const contact = await siteSettings();
  const format = await getFormatter();
  const { rabbits, pairs, guides, upcoming } = await shopData(
    await getLocale(),
  );
  const money = (value: number) => format.number(value, 'money');
  const chat = whatsappLink(
    contact.whatsapp,
    t('whatsappMessage', { brand: site.name }),
  );
  const heroPair = pairs.at(0);
  // A few of them, reserved ones last; the rest have their own page.
  const someRabbits = rabbits
    .toSorted((a, b) => Number(b.left > 0) - Number(a.left > 0))
    .slice(0, 4);

  return (
    <div className="font-sans">
      {/* Hero */}
      <section className="relative overflow-hidden bg-meadow">
        {/* Soft sunlit shapes behind the hero */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -start-24 -top-24 size-96 rounded-full bg-hay opacity-70 blur-3xl" />
          <div className="absolute -end-16 top-1/3 size-80 rounded-full bg-blush opacity-70 blur-3xl" />
        </div>

        <div className="relative mx-auto grid max-w-(--container-page) items-center gap-12 px-6 pt-14 pb-32 lg:grid-cols-2 lg:pt-20">
          <div className="flex flex-col items-start gap-6">
            <p className="intro-0 rounded-full bg-card px-4 py-1 text-small font-bold text-brand shadow-card">
              {t('eyebrow')}
            </p>
            <h1 className="intro-1 font-display text-display">
              {t('titleLead')}{' '}
              <span className="relative inline-block text-brand">
                {t('titleAccent')}
                {/* A carrot-orange line drawn under the words. Urdu takes two
                    lines on phones and in two columns: there it is as long as
                    the last one, and drawn from the right. */}
                <svg
                  viewBox="0 0 300 20"
                  preserveAspectRatio="none"
                  aria-hidden
                  className="absolute start-0 -bottom-2 h-3 w-full rtl:-scale-x-100 rtl:max-sm:w-2/3 rtl:lg:w-2/3"
                >
                  <path
                    d="M3 14C60 5 140 3 297 9"
                    pathLength={1}
                    fill="none"
                    strokeWidth={6}
                    strokeLinecap="round"
                    className="draw-line stroke-accent"
                  />
                </svg>
              </span>
            </h1>
            <p className="intro-2 max-w-md text-body text-muted">
              {t('intro')}
            </p>
            <div className="intro-3 flex flex-wrap gap-3">
              <a
                href="#rabbits"
                className="rounded-full bg-brand px-6 py-3 text-body font-bold text-white shadow-card transition duration-(--duration-fast) hover:-translate-y-0.5 hover:shadow-pop"
              >
                {t('heroRabbits')}
              </a>
              {/* Not on phones: "Pairs" is always in their bottom bar. */}
              <Link
                href="/pairs#build"
                className="max-sm:hidden rounded-full bg-card px-6 py-3 text-body font-bold text-brand shadow-card transition duration-(--duration-fast) hover:-translate-y-0.5 hover:shadow-pop"
              >
                {t('heroBuild')}
              </Link>
              {upcoming.length > 0 && (
                <Link
                  href="/coming-soon"
                  className="inline-flex items-center gap-2 rounded-full bg-hay px-6 py-3 text-body font-bold shadow-card transition duration-(--duration-fast) hover:-translate-y-0.5 hover:shadow-pop"
                >
                  <CalendarIcon className="size-5" />
                  {t('upcoming.title')}
                </Link>
              )}
            </div>
          </div>

          {/* A ready-made pair: the shop's signature. Hidden while there is
              none, for example when its rabbits are reserved. */}
          {heroPair && (
            <div className="intro-2 mx-auto w-full max-w-md">
              <Link
                href={`/pairs/${heroPair.slug}`}
                className="group block rotate-2 rounded-xl bg-card p-5 shadow-pop transition-transform duration-(--duration-slow) hover:rotate-0 motion-safe:animate-float rtl:-rotate-2"
              >
                <div className="overflow-hidden rounded-lg">
                  <PairCover
                    pair={heroPair}
                    alt={`${heroPair.male.name} ${t('ready.and')} ${heroPair.female.name}`}
                    sizes="28rem"
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                  <div>
                    <p className="font-display text-h3">
                      {heroPair.male.name} {t('ready.and')}{' '}
                      {heroPair.female.name}
                    </p>
                    {heroPair.saving > 0 && (
                      <p className="text-small text-muted line-through">
                        {heroPair.hasOwnPrice
                          ? t('ready.separately', {
                              amount: money(heroPair.before),
                            })
                          : money(heroPair.before)}
                      </p>
                    )}
                  </div>
                  <p className="font-display text-h2 text-brand">
                    {money(heroPair.price)}
                  </p>
                </div>
                {heroPair.saving > 0 && (
                  <p className="mt-3 w-fit rounded-full bg-accent-soft px-3 py-1 text-small font-bold">
                    {t('ready.save', { amount: money(heroPair.saving) })}
                  </p>
                )}
              </Link>
            </div>
          )}
        </div>

        {/* Grass edge into the next section */}
        <svg
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-12 w-full fill-canvas"
        >
          <path d="M0 60V30c120-22 240-22 360 0s240 22 360 0 240-22 360 0 240 22 360 0v30Z" />
        </svg>
      </section>

      {/* The rabbits */}
      <section
        id="rabbits"
        className="mx-auto max-w-(--container-page) scroll-mt-16 px-6 py-16"
      >
        <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-h1">{t('available.title')}</h2>
          <p className="rounded-full bg-meadow px-4 py-1 text-small font-bold text-brand">
            {t('available.count', {
              count: rabbits.reduce((sum, rabbit) => sum + rabbit.left, 0),
            })}
          </p>
        </div>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {someRabbits.map((rabbit) => (
            <li
              key={rabbit.id}
              // The fourth only fills the row where there are two columns.
              className="reveal nth-4:hidden sm:max-lg:nth-4:block"
            >
              <RabbitCard rabbit={rabbit} />
            </li>
          ))}
        </ul>
        <Link
          href="/rabbits"
          className="mx-auto mt-8 flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 text-body font-bold text-white shadow-card transition-[gap] duration-(--duration-base) hover:gap-3"
        >
          {t('available.all')}
          <ArrowIcon className="size-5" />
        </Link>
      </section>

      <FreeGiftsBand />

      <ReadyPairs pairs={pairs.slice(0, 2)} contact={contact} seeAll />

      {/* Making your own pair has its own page: here only the way in. */}
      <section className="bg-meadow">
        <div className="mx-auto flex max-w-(--container-page) flex-col items-center gap-6 px-6 py-14 text-center sm:flex-row sm:text-start">
          <span
            aria-hidden
            className="flex shrink-0 items-center -space-x-4 rtl:space-x-reverse"
          >
            <span className="grid size-24 place-items-center rounded-full bg-sky ring-4 ring-card">
              <RabbitArt coat={coats[3]} lop className="size-18" />
            </span>
            <span className="grid size-24 place-items-center rounded-full bg-blush ring-4 ring-card">
              <RabbitArt coat={coats[2]} lop className="size-18" />
            </span>
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-h2">{t('build.title')}</h2>
            <p className="text-body text-muted">{t('build.text')}</p>
          </div>
          <Link
            href="/pairs#build"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-6 py-3 text-body font-bold text-white shadow-card transition-[gap] duration-(--duration-base) hover:gap-3"
          >
            {t('build.start')}
            <ArrowIcon className="size-5" />
          </Link>
        </div>
      </section>

      <ComingSoon litters={upcoming} />

      <Reviews reviews={await shopReviews(await getLocale())} />

      {/* How they're raised */}
      <section className="mx-auto max-w-(--container-page) px-6 py-16">
        <h2 className="reveal mb-8 font-display text-h2">
          {t('promise.title')}
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {(
            [
              ['home', HomeIcon],
              ['handled', HeartIcon],
              ['help', ChatIcon],
            ] as const
          ).map(([key, Icon]) => (
            <li
              key={key}
              className="reveal flex gap-4 rounded-xl bg-card p-5 shadow-card"
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-meadow text-brand">
                <Icon className="size-6" />
              </span>
              <p className="text-body">{t(`promise.${key}`)}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Care guides */}
      <section
        id="care"
        className="mx-auto max-w-(--container-page) scroll-mt-16 px-6 py-16"
      >
        <div className="reveal mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-h2">{t('care.title')}</h2>
            <p className="text-body text-muted">{t('care.text')}</p>
          </div>
          <Link
            href="/guides"
            className="inline-flex items-center gap-1 text-body font-bold text-brand transition-[gap] duration-(--duration-base) hover:gap-2"
          >
            {t('care.all')}
            <ArrowIcon className="size-4" />
          </Link>
        </div>
        <ul className="grid gap-6 md:grid-cols-3">
          {guides.map((guide, index) => (
            <li key={guide.id} className="reveal">
              <GuideCard
                guide={guide}
                tint={guideTints[index % guideTints.length]}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* About and the last call */}
      <section className="mx-auto max-w-(--container-page) px-6 pt-8 pb-24">
        <div className="reveal grid items-center gap-8 rounded-xl bg-brand-soft p-8 lg:grid-cols-2 lg:p-12">
          <div className="flex flex-col gap-3">
            <h2 className="font-display text-h2">{t('about.title')}</h2>
            <p className="text-body text-muted">{t('about.text')}</p>
            <Link
              href="/about"
              className="inline-flex items-center gap-1 self-start text-body font-bold text-brand transition-[gap] duration-(--duration-base) hover:gap-2"
            >
              {t('about.more')}
              <ArrowIcon className="size-4" />
            </Link>
          </div>
          <div className="flex flex-col items-start gap-4 rounded-xl bg-card p-6 shadow-card">
            <h2 className="font-display text-h3">{t('cta.title')}</h2>
            <p className="text-body text-muted">{t('cta.text')}</p>
            <a
              href={chat}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-body font-bold text-white transition duration-(--duration-fast) hover:-translate-y-0.5"
            >
              <ChatIcon className="size-5" />
              {t('whatsapp')}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
