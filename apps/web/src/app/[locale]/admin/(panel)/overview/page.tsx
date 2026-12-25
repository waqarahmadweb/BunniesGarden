import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { ProfitReport } from '@/components/admin/profit-report';
import { SalesReport } from '@/components/admin/sales-report';
import { Link } from '@/i18n/navigation';
import { overview } from '@/lib/admin/overview';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.overview');
  return { title: t('title') };
}

export default async function OverviewPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.overview');
  const tCare = await getTranslations('Admin.care');
  const format = await getFormatter();
  const data = await overview();

  const cards = [
    {
      href: '/admin/orders?status=new',
      label: t('newOrders'),
      value: format.number(data.newOrders),
      tint: 'bg-accent-soft',
    },
    {
      href: '/admin/care',
      label: t('careDue'),
      value: format.number(data.care.length),
      tint: data.care.length > 0 ? 'bg-error-soft' : 'bg-meadow',
    },
    {
      href: '/admin/rabbits',
      label: t('forSale'),
      value: format.number(data.forSale),
      tint: 'bg-sky',
    },
    {
      href: '/admin/orders?status=done',
      label: t('sales', { count: data.sales.thisMonth.count }),
      value: format.number(data.sales.thisMonth.money, 'money'),
      tint: 'bg-hay',
    },
  ];
  const panel = 'flex flex-col gap-3 rounded-xl bg-card p-5 shadow-card';
  const row =
    'flex items-center justify-between gap-3 rounded-lg px-3 py-3 hover:bg-chip';

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">
          {format.dateTime(new Date(data.today), {
            dateStyle: 'full',
            timeZone: 'UTC',
          })}
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label}>
            <Link
              href={card.href}
              className={cn(
                'flex h-full flex-col justify-between gap-2 rounded-xl p-4 transition-transform duration-(--duration-fast) hover:-translate-y-0.5',
                card.tint,
              )}
            >
              <span className="text-small font-bold">{card.label}</span>
              <span className="font-display text-h2">{card.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <ProfitReport profit={data.profit} />

      <SalesReport sales={data.sales} />

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <section className={panel}>
          <h2 className="font-display text-h3">{t('newOrders')}</h2>
          {data.orders.length === 0 ? (
            <p className="text-body text-muted">{t('noOrders')}</p>
          ) : (
            <ul>
              {data.orders.map((order) => (
                <li key={order.id}>
                  <Link href={`/admin/orders/${order.id}`} className={row}>
                    <span className="min-w-0">
                      <span className="block truncate text-body font-bold">
                        {order.item}
                      </span>
                      <span className="block truncate text-small text-muted">
                        {order.name} · {order.city}
                      </span>
                    </span>
                    <span className="shrink-0 text-small text-muted">
                      {format.dateTime(order.createdAt, 'when')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={panel}>
          <h2 className="font-display text-h3">{t('careDue')}</h2>
          {data.care.length === 0 ? (
            <p className="text-body text-muted">{t('noCare')}</p>
          ) : (
            <ul>
              {data.care.slice(0, 5).map((task) => (
                <li key={task.id}>
                  <Link href="/admin/care" className={row}>
                    <span className="min-w-0">
                      <span className="block truncate text-body font-bold">
                        {task.title}
                      </span>
                      <span className="block truncate text-small text-muted">
                        {task.rabbitName ?? tCare('room')}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-3 py-1 text-tiny font-bold',
                        task.status === 'overdue'
                          ? 'bg-error text-white'
                          : 'bg-warning-soft text-warning',
                      )}
                    >
                      {task.status === 'overdue'
                        ? tCare('late', { days: -task.daysLeft })
                        : tCare('dueToday')}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
