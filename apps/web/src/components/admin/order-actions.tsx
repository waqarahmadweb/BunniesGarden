'use client';

import { useTranslations } from 'next-intl';
import { useState, useTransition } from 'react';
import {
  moveOrder,
  saveOrderPrice,
} from '@/app/[locale]/admin/(panel)/orders/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SpinnerIcon } from '@/components/ui/icons';
import { SubmitButton } from '@/components/ui/submit-button';
import { cn } from '@/lib/cn';
import { orderNext, type OrderStatus } from '@/lib/order';

// An order's next steps: confirm, mark sold (which asks what was paid), or
// cancel (which asks again). A sold one can be undone, or its price changed.
export function OrderActions({
  id,
  status,
  price,
}: {
  id: string;
  status: OrderStatus;
  // What it costs so far, to start from. Null when nothing is agreed yet.
  price: number | null;
}) {
  const t = useTranslations('Admin.orders');
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<OrderStatus | null>(null);
  const [asking, setAsking] = useState(false);
  // The price box: open to mark the order sold, or only to change the price.
  const [pricing, setPricing] = useState<'done' | 'price' | null>(null);
  const [amount, setAmount] = useState('');
  const [wrongPrice, setWrongPrice] = useState<'price' | 'advance' | null>(
    null,
  );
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
  const openPrice = (why: 'done' | 'price') => {
    setAmount(price === null ? '' : String(price));
    setWrongPrice(null);
    setAsking(false);
    setPricing(why);
  };
  const savePrice = (event: React.FormEvent) => {
    event.preventDefault();
    // An empty box is no price, not zero.
    const value = amount.trim() === '' ? Number.NaN : Number(amount);
    start(async () => {
      const answer =
        pricing === 'done'
          ? await moveOrder(id, 'done', value)
          : await saveOrderPrice(id, value);
      setTaken(answer === 'taken');
      const wrong = answer === 'price' || answer === 'advance' ? answer : null;
      setWrongPrice(wrong);
      if (!wrong) setPricing(null);
    });
  };

  if (pricing) {
    const paidError =
      wrongPrice && t(wrongPrice === 'advance' ? 'belowAdvance' : 'paidError');
    return (
      <form
        onSubmit={savePrice}
        noValidate
        className="flex flex-col gap-3 motion-safe:animate-pop"
      >
        <Field id="paid" label={t('paid')} error={paidError}>
          <input
            id="paid"
            type="number"
            inputMode="numeric"
            min={0}
            step={100}
            dir="ltr"
            // Opened by a tap on its own button, so the next thing is typing.
            // oxlint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            aria-describedby={describedBy('paid', undefined, paidError)}
            className={inputClass(paidError)}
          />
        </Field>
        <SubmitButton
          pending={pending}
          label={pricing === 'done' ? t('sold') : t('savePrice')}
          busyLabel={t('savingNote')}
        />
        <button
          type="button"
          disabled={pending}
          onClick={() => setPricing(null)}
          className="py-2 text-small font-bold"
        >
          {t('goBack')}
        </button>
      </form>
    );
  }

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
      {next.includes('done') && (
        <button
          type="button"
          disabled={pending}
          onClick={() => openPrice('done')}
          className={cn(
            'rounded-full px-5 py-3 text-body font-bold disabled:opacity-80',
            status === 'confirmed'
              ? 'bg-brand text-white'
              : 'bg-card ring-1 ring-border',
          )}
        >
          {t('sold')}
        </button>
      )}
      <button
        type="button"
        disabled={pending}
        onClick={() => openPrice('price')}
        className="rounded-full bg-card px-5 py-3 text-body font-bold ring-1 ring-border disabled:opacity-80"
      >
        {t('changePrice')}
      </button>
      {!asking ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => setAsking(true)}
          className="self-center py-1 text-small font-bold text-muted underline underline-offset-4"
        >
          {status === 'done' ? t('undo') : t('cancel')}
        </button>
      ) : (
        <div className="flex flex-col gap-2 rounded-lg bg-error-soft p-3 motion-safe:animate-pop">
          {status === 'done' && (
            <p className="text-small font-bold text-error">{t('undoText')}</p>
          )}
          {button(
            'cancelled',
            status === 'done' ? t('undoSure') : t('cancelSure'),
            'bg-error text-white',
          )}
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
