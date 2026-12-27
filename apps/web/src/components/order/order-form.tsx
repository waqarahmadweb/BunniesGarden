'use client';

import { useLocale, useTranslations } from 'next-intl';
import { startTransition, useActionState, useEffect, useState } from 'react';
import type { OrderState } from '@/app/[locale]/(shop)/order/actions';
import { ChatIcon, SpinnerIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { OrderField } from '@/lib/order';
import { Logo } from '@/components/layout/logo';
import { PhotoChoices, type Choice } from './photo-choices';

export type OrderOptions = {
  rabbits: Choice[];
  pairs: Choice[];
  litters: Choice[];
  boys: Choice[];
  girls: Choice[];
};

const kinds = ['rabbit', 'pair', 'custom', 'litter', 'unsure'] as const;
type Kind = (typeof kinds)[number];

// The one a link asked for comes first, so it is in view on phones.
const putFirst = (choices: Choice[], value: string) =>
  choices.toSorted(
    (a, b) => Number(b.value === value) - Number(a.value === value),
  );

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

  const [kind, setKind] = useState<Kind>(
    options.rabbits.length > 0
      ? 'rabbit'
      : options.pairs.length > 0
        ? 'pair'
        : options.litters.length > 0
          ? 'litter'
          : 'unsure',
  );
  const [linked, setLinked] = useState({ item: '', boy: '', girl: '' });

  // Links from rabbit and pair pages fill in what to order:
  // ?rabbit=<slug>, ?pair=<id>, ?litter=<id>, or ?boy=<slug>&girl=<slug>.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const boy = query.get('boy') ?? '';
    const girl = query.get('girl') ?? '';
    const one = (['rabbit', 'pair', 'litter'] as const).find((key) =>
      query.get(key),
    );
    if (!one && !boy && !girl) return;
    const asked = one
      ? { item: `${one}:${query.get(one)}`, boy: '', girl: '' }
      : { item: 'custom', boy, girl };
    setKind(one ?? 'custom');
    setLinked(asked);
    setValues((current) => ({ ...current, ...asked }));
  }, []);

  const pickKind = (next: Kind) => {
    setKind(next);
    // These two have nothing more to pick as the item itself.
    const item = next === 'custom' || next === 'unsure' ? next : '';
    setValues((current) => ({ ...current, item }));
  };
  const pick = (field: 'item' | 'boy' | 'girl') => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }));

  const set =
    (field: keyof typeof values) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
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

  const kindLabel: Record<Kind, string> = {
    rabbit: t('groupRabbits'),
    pair: t('groupPairs'),
    custom: t('custom'),
    litter: t('groupLitters'),
    unsure: t('notSure'),
  };
  const lists = {
    rabbit: options.rabbits,
    pair: options.pairs,
    litter: options.litters,
  };
  // Only what there is right now.
  const shownKinds = kinds.filter((option) =>
    option === 'custom'
      ? options.boys.length > 0 && options.girls.length > 0
      : option === 'unsure' || lists[option].length > 0,
  );

  return (
    <form
      action={formAction}
      // Sent by hand: a plain form action empties the form after each answer,
      // which would untick the picked photo.
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => formAction(data));
      }}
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

      <fieldset>
        <legend className="mb-2 text-body font-bold">{t('what')}</legend>
        <div className="flex flex-wrap gap-2">
          {shownKinds.map((option) => (
            <label
              key={option}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-chip px-4 text-small font-bold transition-colors duration-(--duration-fast) has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input
                type="radio"
                name="kind"
                value={option}
                checked={kind === option}
                onChange={() => pickKind(option)}
                className="sr-only"
              />
              {kindLabel[option]}
            </label>
          ))}
        </div>
      </fieldset>

      {(kind === 'rabbit' || kind === 'pair' || kind === 'litter') && (
        <PhotoChoices
          // A new row for a linked one: the old would stay scrolled to where
          // its first card has moved.
          key={`${kind} ${linked.item}`}
          id="item"
          legend={kindLabel[kind]}
          choices={putFirst(lists[kind], linked.item)}
          selected={values.item}
          error={errorFor('item')}
          onSelect={pick('item')}
        />
      )}
      {kind === 'custom' && (
        <>
          <input type="hidden" name="item" value="custom" />
          <PhotoChoices
            key={`boy ${linked.boy}`}
            id="boy"
            legend={t('pickBoy')}
            choices={putFirst(options.boys, linked.boy)}
            selected={values.boy}
            error={errorFor('boy')}
            onSelect={pick('boy')}
          />
          <PhotoChoices
            key={`girl ${linked.girl}`}
            id="girl"
            legend={t('pickGirl')}
            choices={putFirst(options.girls, linked.girl)}
            selected={values.girl}
            error={null}
            onSelect={pick('girl')}
          />
        </>
      )}
      {kind === 'unsure' && (
        <>
          <input type="hidden" name="item" value="unsure" />
          <p className="rounded-lg bg-meadow p-4 text-body">
            {t('notSureText')}
          </p>
        </>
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
