'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useActionState, useEffect, useState } from 'react';
import type { OrderState } from '@/app/[locale]/(shop)/order/actions';
import { ChatIcon, SpinnerIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { OrderField } from '@/lib/order';
import { Logo } from '@/components/layout/logo';

type Option = { value: string; label: string };

export type OrderOptions = {
  rabbits: Option[];
  pairs: Option[];
  litters: Option[];
  boys: Option[];
  girls: Option[];
};

// The order form. Every field is controlled, so nothing typed is lost when
// the server sends back an error. Big fields and one clear button, for
// phones first.
export function OrderForm({
  options,
  action,
}: {
  options: OrderOptions;
  action: (state: OrderState, data: FormData) => Promise<OrderState>;
}) {
  const t = useTranslations('OrderPage');
  const locale = useLocale();
  const [state, formAction, pending] = useActionState(action, {
    status: 'idle',
  });
  const [values, setValues] = useState({
    item: '',
    boy: '',
    girl: '',
    name: '',
    phone: '',
    city: '',
    note: '',
  });

  // Links from rabbit and pair pages fill in what to order:
  // ?rabbit=<slug>, ?pair=<id>, ?litter=<id>, or ?boy=<slug>&girl=<slug>.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const rabbit = query.get('rabbit');
    const pair = query.get('pair');
    const litter = query.get('litter');
    const boy = query.get('boy');
    const girl = query.get('girl');
    setValues((current) => {
      if (rabbit) return { ...current, item: `rabbit:${rabbit}` };
      if (pair) return { ...current, item: `pair:${pair}` };
      if (litter) return { ...current, item: `litter:${litter}` };
      if (boy || girl) {
        return { ...current, item: 'custom', boy: boy ?? '', girl: girl ?? '' };
      }
      return current;
    });
  }, []);

  const set =
    (field: keyof typeof values) =>
    (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) =>
      setValues((current) => ({ ...current, [field]: event.target.value }));

  const errors = state.status === 'error' ? state.errors : {};
  const errorFor = (field: OrderField) => {
    const code = errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  if (state.status === 'done') {
    return (
      <div className="flex flex-col items-start gap-5 rounded-xl bg-card p-8 shadow-pop motion-safe:animate-pop">
        <Logo className="size-16" />
        <h2 className="font-display text-h1">
          {t('doneTitle', { name: state.name })}
        </h2>
        <p className="text-body text-muted">
          {t(state.saved ? 'doneText' : 'doneTextUnsaved')}
        </p>
        <a
          href={state.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 py-4 text-body font-bold text-white sm:w-auto"
        >
          <ChatIcon className="size-5" />
          {t('doneSend')}
        </a>
        <Link
          href="/rabbits"
          className="text-small font-bold text-brand underline underline-offset-4"
        >
          {t('another')}
        </Link>
      </div>
    );
  }

  const fieldClass = (field: OrderField) =>
    cn(
      'w-full rounded-lg border-2 bg-card px-4 py-3 text-body',
      errors[field] ? 'border-error' : 'border-field',
    );

  return (
    <form
      action={formAction}
      noValidate
      className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-pop sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {/* A trap for robots: people never see it, so they leave it empty. */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <Field label={t('what')} error={errorFor('item')} id="item">
        <select
          id="item"
          name="item"
          value={values.item}
          onChange={set('item')}
          aria-invalid={Boolean(errors.item)}
          aria-describedby={errors.item ? 'item-error' : undefined}
          className={fieldClass('item')}
        >
          <option value="">{t('pickOne')}</option>
          <optgroup label={t('groupRabbits')}>
            {options.rabbits.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
          <optgroup label={t('groupPairs')}>
            {options.pairs.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
          {options.litters.length > 0 && (
            <optgroup label={t('groupLitters')}>
              {options.litters.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </optgroup>
          )}
          <option value="custom">{t('custom')}</option>
          <option value="unsure">{t('notSure')}</option>
        </select>
      </Field>

      {values.item === 'custom' && (
        <div className="grid gap-4 rounded-lg bg-meadow p-4 motion-safe:animate-pop sm:grid-cols-2">
          {(
            [
              ['boy', t('boy'), t('pickBoy'), options.boys],
              ['girl', t('girl'), t('pickGirl'), options.girls],
            ] as const
          ).map(([field, label, placeholder, list]) => (
            <Field
              key={field}
              label={label}
              id={field}
              error={field === 'boy' ? errorFor('boy') : null}
            >
              <select
                id={field}
                name={field}
                value={values[field]}
                onChange={set(field)}
                aria-invalid={field === 'boy' && Boolean(errors.boy)}
                aria-describedby={
                  field === 'boy' && errors.boy ? 'boy-error' : undefined
                }
                className={fieldClass(field)}
              >
                <option value="">{placeholder}</option>
                {list.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>
          ))}
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={t('name')} error={errorFor('name')} id="name">
          <input
            id="name"
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={set('name')}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'name-error' : undefined}
            className={fieldClass('name')}
          />
        </Field>
        <Field
          label={t('phone')}
          hint={t('phoneHint')}
          error={errorFor('phone')}
          id="phone"
        >
          <input
            id="phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            value={values.phone}
            onChange={set('phone')}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={cn('phone-hint', errors.phone && 'phone-error')}
            className={cn(fieldClass('phone'), 'text-start')}
          />
        </Field>
      </div>

      <Field label={t('city')} error={errorFor('city')} id="city">
        <input
          id="city"
          name="city"
          autoComplete="address-level2"
          value={values.city}
          onChange={set('city')}
          aria-invalid={Boolean(errors.city)}
          aria-describedby={errors.city ? 'city-error' : undefined}
          className={fieldClass('city')}
        />
      </Field>

      <Field label={t('note')} id="note" error={null}>
        <textarea
          id="note"
          name="note"
          rows={3}
          value={values.note}
          onChange={set('note')}
          placeholder={t('notePlaceholder')}
          className="w-full rounded-lg border-2 border-field bg-card px-4 py-3 text-body"
        />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-4 text-body font-bold text-white transition duration-(--duration-fast) hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-80"
      >
        {pending && <SpinnerIcon className="size-5" />}
        {pending ? t('sending') : t('send')}
      </button>
      <p className="text-small text-muted">
        {t('privacy')}{' '}
        <Link href="/privacy" className="font-bold underline">
          {t('privacyLink')}
        </Link>
      </p>
    </form>
  );
}

// A label, the control, an optional hint and the error under it.
function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-body font-bold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-small text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-small font-bold text-error">
          {error}
        </p>
      )}
    </div>
  );
}
