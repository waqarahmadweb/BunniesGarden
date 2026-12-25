'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { ShopRabbit } from '@/lib/shop';
import type { Sex } from '@/lib/rabbits';
import { RabbitCard } from './rabbit-card';

type SexFilter = 'all' | Sex;

// All rabbits, the youngest first, with a boys or girls switch. It runs in the
// browser: the list is small, so every tap answers at once.
export function RabbitBrowser({ rabbits }: { rabbits: ShopRabbit[] }) {
  const t = useTranslations('RabbitsPage');
  const [sex, setSex] = useState<SexFilter>('all');

  const shown = rabbits
    .filter((rabbit) => sex === 'all' || rabbit.sex === sex)
    .toSorted((a, b) => a.ageDays - b.ageDays);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <fieldset className="w-full sm:w-auto">
          <legend className="sr-only">{t('sex')}</legend>
          <div className="flex gap-2">
            {(
              [
                ['all', t('all')],
                ['male', `♂ ${t('boys')}`],
                ['female', `♀ ${t('girls')}`],
              ] as const
            ).map(([value, label]) => (
              <label
                key={value}
                className="flex-1 cursor-pointer whitespace-nowrap rounded-full bg-chip px-4 py-3 text-center text-body font-bold transition-colors duration-(--duration-fast) has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand sm:px-6"
              >
                <input
                  type="radio"
                  name="sex"
                  value={value}
                  checked={sex === value}
                  onChange={() => setSex(value)}
                  className="sr-only"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <p
          aria-live="polite"
          className="rounded-full bg-meadow px-4 py-1 text-small font-bold text-brand"
        >
          {t('count', {
            // A card can stand for several rabbits.
            count: shown.reduce((sum, r) => sum + Math.max(1, r.left), 0),
          })}
        </p>
      </div>

      {shown.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((rabbit) => (
            <li key={rabbit.id} className="motion-safe:animate-pop">
              <RabbitCard rabbit={rabbit} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl bg-card p-10 text-center font-display text-h3 shadow-card">
          {t('empty')}
        </p>
      )}
    </div>
  );
}
