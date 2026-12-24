import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { RabbitList } from '@/components/admin/rabbit-list';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { saleOrders } from '@/lib/admin/orders';
import { allRabbits } from '@/lib/admin/rabbits';
import { requireAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.rabbits');
  return { title: t('title') };
}

export default async function AdminRabbitsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.rabbits');
  const [list, orders] = await Promise.all([allRabbits(), saleOrders()]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/rabbits/new"
          className="rounded-full bg-brand px-6 py-3 text-body font-bold text-white"
        >
          {t('add')}
        </Link>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('empty')}
        </p>
      ) : (
        <RabbitList
          rabbits={list}
          today={todayIn(site.timeZone)}
          saleOrders={Object.fromEntries(orders)}
        />
      )}
    </div>
  );
}
