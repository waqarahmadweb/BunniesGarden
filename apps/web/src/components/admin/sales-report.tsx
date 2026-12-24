import { useFormatter, useTranslations } from 'next-intl';
import type { Sales } from '@/lib/admin/overview';

// How sales are going: totals, the last months as bars, and the breeds that
// sell most.
export function SalesReport({ sales }: { sales: Sales }) {
  const t = useTranslations('Admin.overview');
  const format = useFormatter();
  const money = (value: number) => format.number(value, 'money');
  const panel = 'flex flex-col gap-4 rounded-xl bg-card p-5 shadow-card';
  const top = Math.max(1, ...sales.months.map((month) => month.money));
  const topBreed = Math.max(1, ...sales.breeds.map(({ count }) => count));
  const monthName = (month: string, style: 'short' | 'long') =>
    format.dateTime(new Date(`${month}-01`), {
      month: style,
      ...(style === 'long' && { year: 'numeric' }),
      timeZone: 'UTC',
    });

  const totals = [
    [t('earnedAll'), sales.all],
    [t('earnedYear'), sales.year],
    [t('earnedLastMonth'), sales.lastMonth],
  ] as const;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-h2">{t('salesTitle')}</h2>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {totals.map(([label, total]) => (
          <div key={label} className="rounded-xl bg-card p-4 shadow-card">
            <dt className="text-small font-bold">{label}</dt>
            <dd className="font-display text-h3">{money(total.money)}</dd>
            <dd className="text-small text-muted">
              {t('rabbitsSold', { count: total.count })}
            </dd>
          </div>
        ))}
        <div className="rounded-xl bg-card p-4 shadow-card">
          <dt className="text-small font-bold">{t('average')}</dt>
          <dd className="font-display text-h3">{money(sales.average)}</dd>
          <dd className="text-small text-muted">{t('averageHint')}</dd>
        </div>
      </dl>

      {sales.all.count > 0 && (
        <div className="grid items-start gap-5 lg:grid-cols-2">
          <div className={panel}>
            <h3 className="font-display text-h3">{t('byMonth')}</h3>
            <ul className="flex gap-2">
              {sales.months.map((month) => (
                <li
                  key={month.month}
                  tabIndex={0}
                  className="group relative flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg hover:bg-chip"
                >
                  <span className="sr-only">
                    {monthName(month.month, 'long')}: {money(month.money)},{' '}
                    {t('rabbitsSold', { count: month.count })}
                  </span>
                  <span
                    aria-hidden
                    className="flex h-44 w-full flex-col items-center justify-end border-b border-border"
                  >
                    <span className="text-tiny font-bold">
                      {month.money > 0 &&
                        format.number(month.money, {
                          notation: 'compact',
                          maximumFractionDigits: 1,
                        })}
                    </span>
                    {/* 85%: room for the amount over the tallest bar */}
                    <span
                      style={{ height: `${(month.money / top) * 85}%` }}
                      className="w-6 max-w-full rounded-t-sm bg-brand"
                    />
                  </span>
                  <span aria-hidden className="text-tiny text-muted">
                    {monthName(month.month, 'short')}
                  </span>
                  <span
                    aria-hidden
                    className="pointer-events-none absolute bottom-full z-(--z-popover) hidden rounded-lg bg-ink px-3 py-2 text-center text-tiny whitespace-nowrap text-white shadow-pop group-hover:block group-focus:block"
                  >
                    <span className="block font-bold">
                      {money(month.money)}
                    </span>
                    {t('rabbitsSold', { count: month.count })}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className={panel}>
            <h3 className="font-display text-h3">{t('byBreed')}</h3>
            <ul className="flex flex-col gap-3">
              {sales.breeds.map(({ breed, count }) => (
                <li key={breed}>
                  <span className="flex justify-between gap-3 text-body">
                    <span className="min-w-0 truncate">{breed}</span>
                    <span className="font-bold">{format.number(count)}</span>
                  </span>
                  <span aria-hidden className="mt-1 block rounded-sm bg-chip">
                    <span
                      style={{ width: `${(count / topBreed) * 100}%` }}
                      className="block h-2 rounded-sm bg-brand"
                    />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
