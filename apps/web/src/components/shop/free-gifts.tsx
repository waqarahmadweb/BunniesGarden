import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { BoxArt, FeedArt, HayArt } from './gift-art';

const gifts = [
  ['box', BoxArt, 'bg-sky'],
  ['feed', FeedArt, 'bg-hay'],
  ['hay', HayArt, 'bg-meadow'],
] as const;

// What comes free with every rabbit, as a small panel beside a price or an
// order.
export function FreeGifts({ pair = false }: { pair?: boolean }) {
  const t = useTranslations('Gifts');
  return (
    <section className="rounded-xl bg-card p-5 shadow-card">
      <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-h3">
        <span className="rounded-full bg-brand px-3 py-1 font-sans text-small font-bold text-white">
          {t('free')}
        </span>
        {pair ? t('withPair') : t('withRabbit')}
      </h2>
      <ul className="mt-4 grid grid-cols-3 gap-3">
        {gifts.map(([key, Art, tint]) => (
          <li
            key={key}
            className={cn(
              'group flex flex-col items-center gap-2 rounded-lg p-3 text-center',
              tint,
            )}
          >
            <Art className="w-full max-w-24 motion-safe:group-hover:animate-hop" />
            <span className="text-small font-bold">{t(`${key}.title`)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

// The same three as a band of the home page, big, with a line about each.
export function FreeGiftsBand() {
  const t = useTranslations('Gifts');
  return (
    <section className="mx-auto max-w-(--container-page) px-6 pb-16">
      <div className="reveal mb-8 flex max-w-2xl flex-col gap-2">
        <p className="self-start rounded-full bg-brand px-4 py-1 text-small font-bold text-white">
          {t('free')}
        </p>
        <h2 className="font-display text-h1">{t('title')}</h2>
        <p className="text-body text-muted">{t('text')}</p>
      </div>
      <ul className="grid gap-6 sm:grid-cols-3">
        {gifts.map(([key, Art, tint]) => (
          <li
            key={key}
            className="reveal group flex items-center gap-5 overflow-hidden rounded-xl bg-card shadow-card sm:flex-col sm:items-stretch sm:gap-0"
          >
            <span
              className={cn(
                'grid w-32 shrink-0 place-items-center self-stretch p-4 sm:w-auto sm:p-6',
                tint,
              )}
            >
              <Art className="w-full max-w-40 motion-safe:group-hover:animate-hop" />
            </span>
            <div className="py-4 pe-5 sm:p-5">
              <h3 className="font-display text-h3">{t(`${key}.title`)}</h3>
              <p className="text-body text-muted">{t(`${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
