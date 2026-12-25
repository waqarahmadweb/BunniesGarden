import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { sexSymbol } from '@/components/rabbits/sex';
import { ArrowIcon, ChatIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import type { ShopPair } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';
import { PairCover } from './pair-cover';
import type { SiteSettings } from '@/lib/settings';

// Ready-made pairs get their own coloured band, so the cheapest way to buy
// stands out from the rest of the page.
export function ReadyPairs({
  pairs,
  contact,
  seeAll = false,
}: {
  pairs: ShopPair[];
  contact: SiteSettings;
  // A button to the pairs page, where only some of them show.
  seeAll?: boolean;
}) {
  const t = useTranslations('Home');
  const locale = useLocale();
  const format = useFormatter();
  const money = (value: number) => format.number(value, 'money');

  if (pairs.length === 0) return null;

  return (
    <section id="ready" className="scroll-mt-16 bg-hay">
      <div className="mx-auto max-w-(--container-page) px-6 py-16">
        <div className="reveal mb-8 flex max-w-2xl flex-col gap-2">
          {pairs.some((pair) => pair.hasOwnPrice) && (
            <p className="self-start rounded-full bg-brand px-4 py-1 text-small font-bold text-white">
              {t('ready.badge')}
            </p>
          )}
          <h2 className="font-display text-h1">{t('ready.title')}</h2>
          <p className="text-body text-muted">{t('ready.text')}</p>
        </div>

        <ul className="grid gap-6 md:grid-cols-2">
          {pairs.map((pair) => {
            const names = `${pair.male.name} ${t('ready.and')} ${pair.female.name}`;
            const price = money(pair.price);
            const ask = whatsappLink(
              contact.whatsapp,
              t('ready.askMessage', {
                brand: site.name,
                boy: pair.male.name,
                girl: pair.female.name,
                price,
              }),
              { path: `/pairs/${pair.slug}`, locale },
            );

            return (
              <li key={pair.id} className="reveal">
                <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card transition duration-(--duration-base) hover:-translate-y-1 hover:shadow-pop">
                  <Link href={`/pairs/${pair.slug}`} tabIndex={-1} aria-hidden>
                    <PairCover
                      pair={pair}
                      alt={names}
                      sizes="(min-width: 768px) 36rem, 100vw"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col gap-4 p-6">
                    <div>
                      <h3 className="font-display text-h2">
                        <Link
                          href={`/pairs/${pair.slug}`}
                          className="hover:text-brand"
                        >
                          {names}
                        </Link>
                      </h3>
                      <ul className="mt-1 text-small text-muted">
                        {[pair.male, pair.female].map((rabbit) => (
                          <li key={rabbit.id}>
                            {sexSymbol[rabbit.sex]} {rabbit.name}:{' '}
                            {rabbit.breedName} · {t('rabbit.age', rabbit.age)}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
                      <div>
                        <p className="font-display text-h1 text-brand">
                          {price}
                        </p>
                        {pair.saving > 0 && (
                          <p className="text-small text-muted line-through">
                            {pair.hasOwnPrice
                              ? t('ready.separately', {
                                  amount: money(pair.before),
                                })
                              : money(pair.before)}
                          </p>
                        )}
                      </div>
                      {pair.saving > 0 && (
                        <p className="rounded-full bg-accent-soft px-4 py-1 text-body font-bold">
                          {t('ready.save', { amount: money(pair.saving) })}
                        </p>
                      )}
                    </div>

                    <Link
                      href={`/pairs/${pair.slug}`}
                      className="flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-body font-bold text-white transition-[gap] duration-(--duration-base) hover:gap-3"
                    >
                      {t('ready.see')}
                      <ArrowIcon className="size-5" />
                    </Link>
                    <div className="grid grid-cols-2 gap-3">
                      <a
                        href={ask}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t('ready.ask')}
                        className="flex items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-small font-bold text-white"
                      >
                        <ChatIcon className="size-5" />
                        {t('build.sendShort')}
                      </a>
                      <Link
                        href={`/order?pair=${pair.id}`}
                        className="flex items-center justify-center rounded-full border-2 border-brand px-4 py-3 text-small font-bold text-brand"
                      >
                        {t('ready.order')}
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
        {seeAll && (
          <Link
            href="/pairs"
            className="mx-auto mt-8 flex w-fit items-center gap-2 rounded-full bg-brand px-6 py-3 text-body font-bold text-white shadow-card transition-[gap] duration-(--duration-base) hover:gap-3"
          >
            {t('ready.all')}
            <ArrowIcon className="size-5" />
          </Link>
        )}
      </div>
    </section>
  );
}
