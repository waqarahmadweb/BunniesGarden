'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { setRabbitStatus } from '@/app/[locale]/admin/(panel)/rabbits/actions';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { inputClass } from '@/components/ui/field';
import { SpinnerIcon } from '@/components/ui/icons';
import { isLop } from '@/config/breeds';
import { Link, useRouter } from '@/i18n/navigation';
import type { AdminRabbit } from '@/lib/admin/rabbits';
import { cn } from '@/lib/cn';
import { ageFrom, currentPrice } from '@/lib/rabbits';

const statuses = ['for_sale', 'reserved', 'pet', 'sold'] as const;
type Status = (typeof statuses)[number];

const tone: Record<Status, string> = {
  pet: 'bg-meadow text-brand',
  for_sale: 'bg-brand text-white',
  reserved: 'bg-warning-soft text-warning',
  sold: 'bg-chip text-muted',
};

// Every rabbit, with a search, a filter by status, and the status itself to
// change in place. Sold ones only show in their own group: that list grows.
export function RabbitList({
  rabbits,
  today,
  saleOrders,
}: {
  rabbits: AdminRabbit[];
  today: string;
  // The order each sold rabbit left with, by its id.
  saleOrders: Record<string, string>;
}) {
  const t = useTranslations('Admin.rabbits');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<Status | 'all'>('all');

  const words = search.trim().toLowerCase();
  const found = rabbits.filter((rabbit) =>
    [rabbit.name, rabbit.breed, rabbit.colorEn, rabbit.colorUr].some((text) =>
      text.toLowerCase().includes(words),
    ),
  );
  const inGroup = (group: Status | 'all') =>
    found.filter((rabbit) =>
      group === 'all' ? rabbit.status !== 'sold' : rabbit.status === group,
    );
  const shown =
    status === 'sold'
      ? // The last sold first.
        inGroup('sold').toSorted((a, b) =>
          (b.soldOn ?? '').localeCompare(a.soldOn ?? ''),
        )
      : inGroup(status);

  return (
    <div className="flex flex-col gap-4">
      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        aria-label={t('search')}
        placeholder={t('search')}
        className={inputClass()}
      />
      <div
        role="group"
        aria-label={t('filter')}
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
      >
        {(['all', ...statuses] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === status}
            onClick={() => setStatus(option)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-small font-bold',
              option === status
                ? 'bg-brand text-white'
                : 'bg-card ring-1 ring-border',
            )}
          >
            {option === 'all' ? t('all') : t(`status.${option}`)} (
            {inGroup(option).length})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('noneFound')}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {shown.map((rabbit) => (
            <RabbitRow
              key={rabbit.id}
              rabbit={rabbit}
              today={today}
              saleOrder={saleOrders[rabbit.id]}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function RabbitRow({
  rabbit,
  today,
  saleOrder,
}: {
  rabbit: AdminRabbit;
  today: string;
  saleOrder?: string;
}) {
  const t = useTranslations('Admin.rabbits');
  const tHome = useTranslations('Home');
  const format = useFormatter();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<'price' | 'color' | null>(null);

  const change = (status: Status) =>
    start(async () => {
      // Selling is written in as an order, so it is on record.
      if (status === 'sold') {
        router.push(`/admin/orders/new?rabbit=${rabbit.id}`);
        return;
      }
      const answer = await setRabbitStatus(rabbit.id, status);
      setError(answer === 'ok' ? null : answer);
    });

  return (
    <li className="relative flex flex-wrap items-center gap-x-4 gap-y-3 rounded-xl bg-card p-4 shadow-card">
      <span
        className={cn(
          'relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg',
          sexTint[rabbit.sex],
        )}
      >
        <RabbitPicture
          photos={rabbit.photos}
          coat={rabbit.coat}
          lop={isLop(rabbit.breed)}
          alt=""
          sizes="4rem"
          artClassName="size-12"
        />
      </span>
      <span className="min-w-0 flex-1">
        {/* The link covers the whole card; the status sits on top of it. */}
        <Link
          href={`/admin/rabbits/${rabbit.id}`}
          className="block font-display text-h3 after:absolute after:inset-0 after:rounded-xl"
        >
          {sexSymbol[rabbit.sex]} {rabbit.name}
        </Link>
        <span className="block text-small text-muted">
          {rabbit.breed} ·{' '}
          {tHome('rabbit.age', ageFrom(rabbit.birthDate, today))}
          {rabbit.status === 'sold'
            ? rabbit.soldOn &&
              ` · ${format.dateTime(new Date(rabbit.soldOn), 'long')}${
                rabbit.soldPrice === null
                  ? ''
                  : ` · ${format.number(rabbit.soldPrice, 'money')}`
              }`
            : rabbit.price !== null &&
              ` · ${format.number(currentPrice(rabbit), 'money')}`}
          {rabbit.status !== 'sold' && rabbit.salePrice !== null && (
            <span className="ms-2 rounded-full bg-error-soft px-2 py-0.5 text-tiny font-bold text-error">
              {t('onSale')}
            </span>
          )}
          {rabbit.status !== 'sold' && rabbit.pairOnly && (
            <span className="ms-2 rounded-full bg-accent-soft px-2 py-0.5 text-tiny font-bold text-ink">
              {t('pairOnly')}
            </span>
          )}
          {rabbit.status !== 'sold' && rabbit.quantity > 1 && (
            <span className="ms-2 rounded-full bg-chip px-2 py-0.5 text-tiny font-bold text-ink">
              {t('many', { count: rabbit.quantity })}
            </span>
          )}
        </span>
      </span>
      {/* On phones on its own line, under the text. */}
      <span className="relative flex w-full items-center gap-2 ps-20 sm:w-auto sm:ps-0">
        {pending && <SpinnerIcon className="size-5 text-brand" />}
        {saleOrder && rabbit.status === 'sold' ? (
          <Link
            href={`/admin/orders/${saleOrder}`}
            className="rounded-full bg-chip px-4 py-2 text-small font-bold text-brand"
          >
            {t('seeOrder')}
          </Link>
        ) : (
          <select
            value={rabbit.status}
            disabled={pending}
            onChange={(event) => change(event.target.value as Status)}
            aria-label={t('statusOf', { name: rabbit.name })}
            className={cn(
              'rounded-full px-3 py-2 text-small font-bold disabled:opacity-60',
              tone[rabbit.status],
            )}
          >
            {statuses.map((status) => (
              <option key={status} value={status} className="bg-card text-ink">
                {t(`status.${status}`)}
              </option>
            ))}
          </select>
        )}
      </span>
      {error && (
        <p role="alert" className="w-full text-small font-bold text-error">
          {t(`errors.${error}`)}
        </p>
      )}
    </li>
  );
}
