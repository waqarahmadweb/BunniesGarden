import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFormatter, getTranslations } from 'next-intl/server';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { OrderActions } from '@/components/admin/order-actions';
import { OrderDelivery } from '@/components/admin/order-delivery';
import { OrderNote } from '@/components/admin/order-note';
import { OrderStatusPill } from '@/components/admin/order-status';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { ArrowIcon, ChatIcon, PhoneIcon } from '@/components/ui/icons';
import { isLop } from '@/config/breeds';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { orderById } from '@/lib/admin/orders';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { orderNumber, takesOfEach } from '@/lib/order';
import { currentPrice, todayIn } from '@/lib/rabbits';
import { toWhatsappNumber, whatsappLink } from '@/lib/whatsapp';
import { deleteOrder, forgetBuyer } from '../actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.orders');
  return { title: t('one') };
}

// Everything about one order: what was asked for, the rabbits as they are
// now, the buyer and how to reach them, and the next step.
export default async function OrderPage({
  params,
}: PageProps<'/[locale]/admin/orders/[id]'>) {
  await requireAdmin();
  const order = await orderById((await params).id);
  if (!order) notFound();
  const t = await getTranslations('Admin.orders');
  const tStatus = await getTranslations('Admin.rabbits.status');
  const format = await getFormatter();
  const chat = toWhatsappNumber(order.phone);
  // Where an order without a price starts from.
  const rabbitsPrice =
    order.rabbits.length > 0
      ? takesOfEach(order) *
        order.rabbits.reduce((sum, rabbit) => sum + currentPrice(rabbit), 0)
      : null;
  const isOpen = order.status === 'new' || order.status === 'confirmed';
  const hasDetails = [
    order.name,
    order.phone,
    order.city,
    order.note,
    order.adminNote,
    order.deliveryNote,
  ].some(Boolean);
  const card = 'flex flex-col gap-4 rounded-xl bg-card p-5 shadow-card';
  const when = (date: Date) =>
    format.dateTime(date, { dateStyle: 'medium', timeStyle: 'short' });
  const facts = [
    { label: t('name'), value: order.name },
    { label: t('phone'), value: <bdi dir="ltr">{order.phone}</bdi> },
    { label: t('city'), value: order.city },
    // A sale written in by hand may not name its buyer.
  ].filter((_, index) => [order.name, order.phone, order.city][index]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="font-display text-h1">
          {t('one')} <bdi>{orderNumber(order.id)}</bdi>
        </h1>
        <OrderStatusPill status={order.status} />
        <p className="w-full text-body text-muted">
          {t(order.manual ? 'addedByYou' : 'received', {
            date: when(order.createdAt),
          })}
          {order.soldOn && (
            <>
              {' · '}
              {t('soldOn', {
                date: format.dateTime(new Date(order.soldOn), 'long'),
              })}
            </>
          )}
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-2">
          <section className={card}>
            <h2 className="font-display text-h3">{t('ordered')}</h2>
            <p className="rounded-lg bg-meadow p-4 text-body font-bold">
              {order.item}
            </p>
            {order.taken && (
              <p className="rounded-lg bg-warning-soft px-3 py-2 text-small font-bold text-warning">
                {t('taken')}
              </p>
            )}
            {order.litterId && (
              <Link
                href={`/admin/litters/${order.litterId}`}
                className="inline-flex items-center gap-2 self-start text-body font-bold text-brand"
              >
                {t('seeLitter')}
                <ArrowIcon className="size-4" />
              </Link>
            )}
            {order.rabbits.length > 0 && (
              <ul className="flex flex-col divide-y divide-border">
                {order.rabbits.map((rabbit) => (
                  <li key={rabbit.id}>
                    <Link
                      href={`/admin/rabbits/${rabbit.id}`}
                      className="flex items-center gap-4 py-3"
                    >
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
                        <span className="block text-body font-bold">
                          {sexSymbol[rabbit.sex]} {rabbit.name}
                        </span>
                        <span className="block text-small text-muted">
                          {rabbit.breed} · {tStatus(rabbit.status)}
                        </span>
                      </span>
                      {rabbit.price !== null && (
                        <span className="shrink-0 font-display text-brand">
                          {format.number(currentPrice(rabbit), 'money')}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {order.price !== null && (
              <p className="flex items-center justify-between gap-4 border-t border-border pt-4">
                <span className="text-body font-bold">{t('total')}</span>
                <span className="font-display text-h3 text-brand">
                  {format.number(order.price, 'money')}
                </span>
              </p>
            )}
            {order.advance > 0 && (
              <dl className="flex flex-col gap-1 text-body">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">{t('advance')}</dt>
                  <dd className="font-bold">
                    {format.number(order.advance, 'money')}
                  </dd>
                </div>
                {isOpen && order.price !== null && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-muted">{t('stillToPay')}</dt>
                    <dd className="font-bold">
                      {format.number(
                        Math.max(0, order.price - order.advance),
                        'money',
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </section>

          {order.status !== 'cancelled' && (
            <section className={card}>
              <h2 className="font-display text-h3">{t('delivery')}</h2>
              <OrderDelivery
                id={order.id}
                today={todayIn(site.timeZone)}
                saved={{
                  advance: order.advance,
                  way: order.deliveryWay,
                  deliverOn: order.deliverOn,
                  note: order.deliveryNote,
                }}
              />
            </section>
          )}

          {!order.manual && (
            <section className={card}>
              <h2 className="font-display text-h3">{t('note')}</h2>
              <p
                dir="auto"
                className={cn(
                  'text-body wrap-anywhere whitespace-pre-line',
                  !order.note && 'text-muted',
                )}
              >
                {order.note || t('noNote')}
              </p>
            </section>
          )}

          <section className={card}>
            <OrderNote id={order.id} note={order.adminNote} />
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className={card}>
            <h2 className="font-display text-h3">{t('next')}</h2>
            <OrderActions
              id={order.id}
              status={order.status}
              price={order.price ?? rabbitsPrice}
            />
            {order.updatedAt > order.createdAt && (
              <p className="border-t border-border pt-3 text-small text-muted">
                {t('updated', { date: when(order.updatedAt) })}
              </p>
            )}
          </section>
          <section className={card}>
            <h2 className="font-display text-h3">{t('buyer')}</h2>
            {facts.length === 0 && (
              <p className="text-body text-muted">{t('noBuyer')}</p>
            )}
            <dl className="flex flex-col gap-3">
              {facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-small text-muted">{fact.label}</dt>
                  <dd className="text-body font-bold wrap-anywhere">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="flex flex-wrap gap-2">
              {chat && (
                <a
                  href={whatsappLink(
                    chat,
                    t('chatMessage', {
                      name: order.name,
                      brand: site.name,
                      item: order.item,
                    }),
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 text-body font-bold text-white"
                >
                  <ChatIcon className="size-5" />
                  {t('chat')}
                </a>
              )}
              {order.phone && (
                <a
                  href={`tel:${order.phone}`}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-card px-4 py-2.5 text-body font-bold ring-1 ring-border"
                >
                  <PhoneIcon className="size-5" />
                  {t('call')}
                </a>
              )}
            </div>
          </section>
        </div>
      </div>

      {(order.status === 'new' || order.status === 'cancelled') && (
        <ConfirmDelete
          id={order.id}
          action={deleteOrder}
          labels={{
            open: t('delete'),
            text: t('deleteText'),
            sure: t('deleteSure'),
            cancel: t('keep'),
          }}
        />
      )}
      {order.status === 'confirmed' && (
        <p className="text-small text-muted">{t('deleteFirst')}</p>
      )}
      {/* A sale stays, for the totals: only the buyer is forgotten. */}
      {order.status === 'done' && hasDetails && (
        <ConfirmDelete
          id={order.id}
          action={forgetBuyer}
          labels={{
            open: t('forget'),
            text: t('forgetText'),
            sure: t('forgetSure'),
            cancel: t('keep'),
          }}
        />
      )}
    </div>
  );
}
