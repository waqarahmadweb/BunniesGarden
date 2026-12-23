'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import { moveOrder } from '@/app/[locale]/admin/(panel)/orders/actions';
import { SpinnerIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import { orderNext, type OrderStatus } from '@/lib/order';

// An order's next steps: confirm, mark sold, or cancel (which asks again).
export function OrderActions({
  id,
  status,
}: {
  id: string;
  status: OrderStatus;
}) {
  const t = useTranslations('Admin.orders');
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [asking, setAsking] = useState(false);
  const [taken, setTaken] = useState(false);
  const next = orderNext[status];

  if (next.length === 0)
    return <p className="text-small text-muted">{t('finished')}</p>;

  const move = (to: OrderStatus) => {
    setBusy(to);
    start(async () => {
      setTaken((await moveOrder(id, to)) === 'taken');
      setAsking(false);
    });
  };
  const button = (to: OrderStatus, label: string, className: string) => (
    <button
      type="button"
      disabled={pending}
      onClick={() => move(to)}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-body font-bold disabled:opacity-80',
        className,
      )}
    >
      {pending && busy === to && <SpinnerIcon className="size-5" />}
      {label}
    </button>
  );

  return (
    <div className="flex flex-col gap-3">
      {taken && (
        <p
          role="alert"
          className="rounded-lg bg-error-soft p-3 text-small font-bold text-error"
        >
          {t('takenStop')}
        </p>
      )}
      {next.includes('confirmed') &&
        button('confirmed', t('confirm'), 'bg-brand text-white')}
      {next.includes('done') &&
        button(
          'done',
          t('sold'),
          status === 'confirmed'
            ? 'bg-brand text-white'
            : 'bg-card ring-1 ring-border',
        )}
      {!asking ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => setAsking(true)}
          className="self-center py-1 text-small font-bold text-muted underline underline-offset-4"
        >
          {t('cancel')}
        </button>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg bg-error-soft p-3 motion-safe:animate-pop">
          {button('cancelled', t('cancelSure'), 'bg-error text-white')}
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="py-2 text-small font-bold"
          >
            {t('keep')}
          </button>
        </div>
      )}
    </div>
  );
}
