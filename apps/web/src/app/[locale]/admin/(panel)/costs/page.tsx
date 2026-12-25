import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { CostForm } from '@/components/admin/cost-form';
import { CostRow } from '@/components/admin/cost-row';
import { site } from '@/config/site';
import { allCosts } from '@/lib/admin/costs';
import { requireAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.costs');
  return { title: t('title') };
}

export default async function CostsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.costs');
  const format = await getFormatter();
  const list = await allCosts();
  // "2026-12" and its costs, the newest month first.
  const months = Map.groupBy(list, (cost) => cost.spentOn.slice(0, 7));

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      {/* A new form, so an empty one, each time a cost is added. */}
      <CostForm key={list.length} today={todayIn(site.timeZone)} />
      {list.length === 0 && (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('empty')}
        </p>
      )}
      {[...months].map(([month, costs]) => (
        <section key={month} className="flex flex-col gap-3">
          <h2 className="flex flex-wrap items-baseline justify-between gap-x-4 font-display text-h3">
            {format.dateTime(new Date(`${month}-01`), {
              month: 'long',
              year: 'numeric',
              timeZone: 'UTC',
            })}
            <span className="text-brand">
              {format.number(
                costs.reduce((sum, cost) => sum + cost.amount, 0),
                'money',
              )}
            </span>
          </h2>
          <ul className="flex flex-col gap-2">
            {costs.map((cost) => (
              <CostRow key={cost.id} cost={cost} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
