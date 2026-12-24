'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { ShopRabbit } from '@/lib/shop';
import type { Sex } from '@/lib/rabbits';
import { RabbitCard } from './rabbit-card';

type SexFilter = 'all' | Sex;
type AgeFilter = 'all' | 'young' | 'mid' | 'older';
type Sort = 'newest' | 'cheap' | 'dear';

// Age bands in days: under 3 months, 3 to 6 months, over 6 months.
const ageBands: Record<Exclude<AgeFilter, 'all'>, [number, number]> = {
  young: [0, 91],
  mid: [91, 183],
  older: [183, Infinity],
};

// All rabbits with simple filters. Filters run in the browser: the list is
// small, so every tap answers at once.
export function RabbitBrowser({ rabbits }: { rabbits: ShopRabbit[] }) {
  const t = useTranslations('RabbitsPage');
  const [sex, setSex] = useState<SexFilter>('all');
  const [breed, setBreed] = useState('all');
  const [age, setAge] = useState<AgeFilter>('all');
  const [sort, setSort] = useState<Sort>('newest');

  const breeds = [...new Set(rabbits.map((rabbit) => rabbit.breed))].sort();
  const shown = rabbits
    .filter((rabbit) => sex === 'all' || rabbit.sex === sex)
    .filter((rabbit) => breed === 'all' || rabbit.breed === breed)
    .filter((rabbit) => {
      if (age === 'all') return true;
      const [from, to] = ageBands[age];
      return rabbit.ageDays >= from && rabbit.ageDays < to;
    })
    .toSorted((a, b) => {
      if (sort === 'cheap') return a.price - b.price;
      if (sort === 'dear') return b.price - a.price;
      return a.ageDays - b.ageDays;
    });

  const filtered = sex !== 'all' || breed !== 'all' || age !== 'all';
  const reset = () => {
    setSex('all');
    setBreed('all');
    setAge('all');
  };

  const selectClass =
    'w-full rounded-full border border-field bg-card px-4 py-3 text-body font-bold';

  return (
    <div className="flex flex-col gap-8">
      <form
        aria-label={t('filters')}
        onSubmit={(event) => event.preventDefault()}
        className="grid gap-4 rounded-xl bg-card p-5 shadow-card md:grid-cols-3 lg:grid-cols-5"
      >
        <fieldset className="md:col-span-3 lg:col-span-2">
          <legend className="mb-2 text-small font-bold">{t('sex')}</legend>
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
                className="flex-1 cursor-pointer whitespace-nowrap rounded-full bg-chip px-4 py-3 text-center text-body font-bold transition-colors duration-(--duration-fast) has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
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

        <label className="flex flex-col gap-2 text-small font-bold">
          {t('breed')}
          <select
            value={breed}
            onChange={(event) => setBreed(event.target.value)}
            className={selectClass}
          >
            <option value="all">{t('anyBreed')}</option>
            {breeds.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-small font-bold">
          {t('age')}
          <select
            value={age}
            onChange={(event) => setAge(event.target.value as AgeFilter)}
            className={selectClass}
          >
            <option value="all">{t('anyAge')}</option>
            <option value="young">{t('young')}</option>
            <option value="mid">{t('mid')}</option>
            <option value="older">{t('older')}</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-small font-bold">
          {t('sort')}
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className={selectClass}
          >
            <option value="newest">{t('newest')}</option>
            <option value="cheap">{t('cheap')}</option>
            <option value="dear">{t('dear')}</option>
          </select>
        </label>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p
          aria-live="polite"
          className="rounded-full bg-meadow px-4 py-1 text-small font-bold text-brand"
        >
          {t('count', {
            // A card can stand for several rabbits.
            count: shown.reduce((sum, r) => sum + Math.max(1, r.left), 0),
          })}
        </p>
        {filtered && (
          <button
            type="button"
            onClick={reset}
            className="text-small font-bold text-brand underline underline-offset-4"
          >
            {t('reset')}
          </button>
        )}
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
        <div className="flex flex-col items-center gap-4 rounded-xl bg-card p-10 text-center shadow-card">
          <p className="font-display text-h3">{t('empty')}</p>
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-brand px-6 py-3 text-body font-bold text-white"
          >
            {t('reset')}
          </button>
        </div>
      )}
    </div>
  );
}
