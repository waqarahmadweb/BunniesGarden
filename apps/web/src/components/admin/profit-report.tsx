import { useFormatter, useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import type { Profit } from '@/lib/admin/overview';
import { cn } from '@/lib/cn';

// What is left of the sales after the costs.
export function ProfitReport({ profit }: { profit: Profit }) {
  const t = useTranslations('Admin.overview');
  const format = useFormatter();
  const money = (value: number) => format.number(value, 'money');
  const totals = [
    [t('profitThisMonth'), profit.thisMonth],
    [t('earnedLastMonth'), profit.lastMonth],
    [t('earnedYear'), profit.year],
    [t('profitAll'), profit.all],
  ] as const;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="font-display text-h2">{t('profitTitle')}</h2>
        <Link
          href="/admin/costs"
          className="inline-flex min-h-11 items-center gap-2 text-small font-bold text-brand"
        >
          {t('seeCosts')}
          <ArrowIcon className="size-4" />
        </Link>
      </div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {totals.map(([label, { earned, spent }]) => (
          <div key={label} className="rounded-xl bg-card p-4 shadow-card">
            <dt className="text-small font-bold">{label}</dt>
            <dd
              className={cn(
                'font-display text-h3',
                earned < spent && 'text-error',
              )}
            >
              <bdi>{money(earned - spent)}</bdi>
            </dd>
            <dd className="text-small text-muted">
              {t('spent', { amount: money(spent) })}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
