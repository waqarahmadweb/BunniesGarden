'use client';

import { useTranslations } from 'next-intl';
import { useActionState, useState } from 'react';
import { askForBreed } from '@/app/[locale]/(shop)/breed-alert';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { BellIcon, CheckIcon } from '@/components/ui/icons';
import { SubmitButton } from '@/components/ui/submit-button';
import { breeds } from '@/config/breeds';
import { Link } from '@/i18n/navigation';

// "Tell me when you have this breed": the owner gets the buyer's number.
export function BreedAlertForm({ breed: first = '' }: { breed?: string }) {
  const t = useTranslations('BreedAlert');
  const tBreed = useTranslations('Breeds');
  const [state, action, pending] = useActionState(askForBreed, {
    status: 'idle',
    errors: {},
  });
  // Kept here, so nothing typed is lost when something needs fixing.
  const [values, setValues] = useState({ breed: first, name: '', phone: '' });
  const set =
    (field: keyof typeof values) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((now) => ({ ...now, [field]: event.target.value }));
  const error = (field: 'name' | 'phone') =>
    state.errors[field] ? t(`errors.${field}`) : null;

  return (
    <section className="reveal grid items-center gap-6 rounded-xl bg-hay p-6 sm:p-8 lg:grid-cols-2">
      <div className="flex flex-col items-start gap-3">
        <span className="grid size-12 place-items-center rounded-full bg-card text-brand">
          <BellIcon className="size-6" />
        </span>
        <h2 className="font-display text-h2">{t('title')}</h2>
        <p className="text-body">{t('text')}</p>
      </div>
      {state.status === 'done' ? (
        <output className="flex items-center gap-3 rounded-xl bg-card p-6 text-body font-bold motion-safe:animate-pop">
          <CheckIcon className="size-6 shrink-0 text-brand" />
          {t('done')}
        </output>
      ) : (
        <form
          action={action}
          noValidate
          className="grid gap-4 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2"
        >
          {/* A trap for robots: people never see it, so they leave it empty. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />
          <Field id="alert-breed" label={t('breed')} className="sm:col-span-2">
            <select
              id="alert-breed"
              name="breed"
              // Its own key per value: the form empties itself after sending,
              // and this puts the picked breed back.
              key={values.breed}
              defaultValue={values.breed}
              onChange={set('breed')}
              className={inputClass()}
            >
              <option value="">{t('any')}</option>
              {breeds.map((breed) => (
                <option key={breed.name} value={breed.name}>
                  {tBreed(breed.name)}
                </option>
              ))}
            </select>
          </Field>
          <Field id="alert-name" label={t('name')} error={error('name')}>
            <input
              id="alert-name"
              name="name"
              autoComplete="name"
              maxLength={60}
              value={values.name}
              onChange={set('name')}
              aria-describedby={describedBy(
                'alert-name',
                undefined,
                error('name'),
              )}
              className={inputClass(error('name'))}
            />
          </Field>
          <Field id="alert-phone" label={t('phone')} error={error('phone')}>
            <input
              id="alert-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="0300 1234567"
              value={values.phone}
              onChange={set('phone')}
              aria-describedby={describedBy(
                'alert-phone',
                undefined,
                error('phone'),
              )}
              className={inputClass(error('phone'))}
            />
          </Field>
          {state.status === 'failed' && (
            <p
              role="alert"
              className="text-small font-bold text-error sm:col-span-2"
            >
              {t('failed')}
            </p>
          )}
          <SubmitButton
            pending={pending}
            label={t('send')}
            busyLabel={t('sending')}
            className="sm:col-span-2"
          />
          <p className="text-small text-muted sm:col-span-2">
            {t('privacy')}{' '}
            <Link href="/privacy" className="font-bold underline">
              {t('privacyLink')}
            </Link>
          </p>
        </form>
      )}
    </section>
  );
}
