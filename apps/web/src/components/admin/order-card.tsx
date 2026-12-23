'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { moveOrder } from '@/app/[locale]/admin/(panel)/orders/actions';
import { ChatIcon, SpinnerIcon } from '@/components/ui/icons';
import type { AdminOrder } from '@/lib/admin/orders';
import { cn } from '@/lib/cn';
import { orderNext, type OrderStatus } from '@/lib/order';
import { toWhatsappNumber, whatsappLink } from '@/lib/whatsapp';

const pill: Record<OrderStatus, string> = {
  new: 'bg-accent text-white',
  confirmed: 'bg-warning-soft text-warning',
  done: 'bg-brand text-white',
  cancelled: 'bg-chip text-muted',
};

// One order: what, who, how to reach them, and the next step.
export function OrderCard({ order }: { order: AdminOrder }) {
  const t = useTranslations('Admin.orders');
  const format = useFormatter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [asking, setAsking] = useState(false);
  const chat = toWhatsappNumber(order.phone);
  const next = orderNext[order.status];

  const move = (to: OrderStatus) => {
    setBusy(to);
    start(async () => {
      await moveOrder(order.id, to);
      setAsking(false);
    });
  };

  const button = (to: OrderStatus, label: string, className: string) => (
    <button
      type="button"
      disabled={pending}
      onClick={() => move(to)}
      className={cn(
        'inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-body font-bold disabled:opacity-80',
        className,
      )}
    >
      {pending && busy === to && <SpinnerIcon className="size-5" />}
      {label}
    </button>
  );

  return (
    <li className="rounded-xl bg-card p-4 shadow-card sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-small text-muted">
            {format.dateTime(order.createdAt, 'when')}
          </p>
          <h3 className="font-display text-h3">{order.item}</h3>
        </div>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-small font-bold',
            pill[order.status],
          )}
        >
          {t(`status.${order.status}`)}
        </span>
      </div>

      <dl className="mt-3 grid gap-x-6 gap-y-1 text-body sm:grid-cols-2">
        <div className="flex gap-2">
          <dt className="text-muted">{t('name')}</dt>
          <dd className="font-bold">{order.name}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted">{t('city')}</dt>
          <dd className="font-bold">{order.city}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-muted">{t('phone')}</dt>
          <dd>
            <a
              href={`tel:${order.phone}`}
              dir="ltr"
              className="font-bold text-brand underline underline-offset-4"
            >
              {order.phone}
            </a>
          </dd>
        </div>
        {order.note && (
          <div className="flex gap-2 sm:col-span-2">
            <dt className="text-muted">{t('note')}</dt>
            <dd>{order.note}</dd>
          </div>
        )}
      </dl>

      {order.taken && (
        <p className="mt-3 rounded-lg bg-warning-soft px-3 py-2 text-small font-bold text-warning">
          {t('taken')}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {chat && (
          <a
            href={whatsappLink(chat)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-2.5 text-body font-bold text-white"
          >
            <ChatIcon className="size-5" />
            {t('chat')}
          </a>
        )}
        {next.includes('confirmed') &&
          button('confirmed', t('confirm'), 'bg-brand text-white')}
        {next.includes('done') &&
          button('done', t('sold'), 'bg-card ring-1 ring-border')}
        {next.includes('cancelled') && !asking && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setAsking(true)}
            className="ms-auto text-small font-bold text-muted underline underline-offset-4"
          >
            {t('cancel')}
          </button>
        )}
      </div>

      {asking && (
        <div className="mt-4 flex flex-wrap items-center gap-3 motion-safe:animate-pop">
          {button('cancelled', t('cancelSure'), 'bg-error text-white')}
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="rounded-full px-5 py-2.5 text-body font-bold"
          >
            {t('keep')}
          </button>
        </div>
      )}
    </li>
  );
}
