import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { OrderStatusPill } from '@/components/admin/order-status';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { orderPage } from '@/lib/admin/orders';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { orderNext, orderNumber, type OrderStatus } from '@/lib/order';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.orders');
  return { title: t('title') };
}

const filters = ['all', 'new', 'confirmed', 'done', 'cancelled'] as const;

export default async function AdminOrdersPage({
  searchParams,
}: PageProps<'/[locale]/admin/orders'>) {
  await requireAdmin();
  const query = await searchParams;
  const status =
    typeof query.status === 'string' && Object.hasOwn(orderNext, query.status)
      ? (query.status as OrderStatus)
      : null;
  const t = await getTranslations('Admin.orders');
  const format = await getFormatter();
  const { list, totals, page, pages } = await orderPage(
    status,
    Number.parseInt(String(query.page), 10) || 1,
  );
  const href = (filter: (typeof filters)[number], to = 1) => ({
    pathname: '/admin/orders',
    query: {
      ...(filter !== 'all' && { status: filter }),
      ...(to > 1 && { page: String(to) }),
    },
  });
  const pageLink =
    'inline-flex items-center gap-2 rounded-full bg-card px-4 py-2.5 text-small font-bold ring-1 ring-border';

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/orders/new"
          className="rounded-full bg-brand px-6 py-3 text-body font-bold text-white"
        >
          {t('addSale')}
        </Link>
      </div>

      <nav
        aria-label={t('filter')}
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0"
      >
        {filters.map((filter) => {
          const current = filter === (status ?? 'all');
          return (
            <Link
              key={filter}
              href={href(filter)}
              aria-current={current ? 'page' : undefined}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-small font-bold',
                current ? 'bg-brand text-white' : 'bg-card ring-1 ring-border',
              )}
            >
              {filter === 'all' ? t('all') : t(`status.${filter}`)} (
              {totals[filter]})
            </Link>
          );
        })}
      </nav>

      {list.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {totals.all === 0 ? t('empty') : t('emptyFilter')}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((order) => (
            <li key={order.id}>
              <Link
                href={`/admin/orders/${order.id}`}
                className="flex items-center gap-3 rounded-lg bg-card px-4 py-3 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5 sm:gap-5"
              >
                <span className="hidden w-20 shrink-0 text-small font-bold text-muted sm:block">
                  <bdi>{orderNumber(order.id)}</bdi>
                </span>
                <span className="min-w-0 flex-1 sm:grid sm:grid-cols-2 sm:items-center sm:gap-5">
                  <span className="block truncate text-body font-bold">
                    {order.item}
                  </span>
                  <span className="block truncate text-small text-muted">
                    {[order.name, order.city].filter(Boolean).join(' · ') ||
                      t('noBuyer')}
                    <span className="sm:hidden">
                      {' '}
                      · {format.dateTime(order.createdAt, 'when')}
                    </span>
                  </span>
                </span>
                <span className="hidden shrink-0 text-small text-muted sm:block">
                  {format.dateTime(order.createdAt, 'when')}
                </span>
                {order.taken && (
                  <span className="shrink-0 rounded-full bg-error-soft px-3 py-1 text-tiny font-bold text-error">
                    {t('takenShort')}
                  </span>
                )}
                <OrderStatusPill status={order.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav
          aria-label={t('pages')}
          className="flex items-center justify-between gap-3"
        >
          {page > 1 ? (
            <Link href={href(status ?? 'all', page - 1)} className={pageLink}>
              <ArrowIcon className="size-4 rotate-180" />
              {t('newer')}
            </Link>
          ) : (
            <span />
          )}
          <span className="text-small text-muted">
            {t('pageOf', { page, pages })}
          </span>
          {page < pages ? (
            <Link href={href(status ?? 'all', page + 1)} className={pageLink}>
              {t('older')}
              <ArrowIcon className="size-4" />
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
