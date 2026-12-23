import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { OrderCard } from '@/components/admin/order-card';
import { allOrders } from '@/lib/admin/orders';
import { requireAdmin } from '@/lib/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.orders');
  return { title: t('title') };
}

export default async function AdminOrdersPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.orders');
  const list = await allOrders();
  const fresh = list.filter((order) => order.status === 'new');
  const confirmed = list.filter((order) => order.status === 'confirmed');
  // Sold and cancelled orders stay for the record, folded away.
  const closed = list.filter(
    (order) => order.status === 'done' || order.status === 'cancelled',
  );

  const group = (title: string, orders: typeof list) =>
    orders.length > 0 && (
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-h2">
          {title} <span className="text-muted">({orders.length})</span>
        </h2>
        <ul className="flex flex-col gap-4">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </ul>
      </section>
    );

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>

      {list.length === 0 && (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('empty')}
        </p>
      )}
      {group(t('groups.new'), fresh)}
      {group(t('groups.confirmed'), confirmed)}
      {closed.length > 0 && (
        <details className="group flex flex-col gap-4">
          <summary className="cursor-pointer font-display text-h3 text-muted">
            {t('groups.closed')} ({closed.length})
          </summary>
          <ul className="mt-4 flex flex-col gap-4">
            {closed.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
