'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { createOwner } from './actions';

export function SetupForm() {
  const t = useTranslations('Admin.setup');
  const locale = useLocale();
  const [state, action, pending] = useActionState(createOwner, { errors: {} });
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Field id="name" label={t('name')} error={error('name')}>
        <input
          id="name"
          name="name"
          autoComplete="name"
          aria-describedby={describedBy('name', undefined, error('name'))}
          className={inputClass(error('name'))}
        />
      </Field>
      <Field id="email" label={t('email')} error={error('email')}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          aria-describedby={describedBy('email', undefined, error('email'))}
          className={inputClass(error('email'))}
        />
      </Field>
      <Field
        id="password"
        label={t('password')}
        hint={t('passwordHint')}
        error={error('password')}
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          dir="ltr"
          aria-describedby={describedBy(
            'password',
            t('passwordHint'),
            error('password'),
          )}
          className={inputClass(error('password'))}
        />
      </Field>
      {error('form') && (
        <p
          role="alert"
          className="rounded-lg bg-error-soft p-3 text-small font-bold text-error"
        >
          {error('form')}
        </p>
      )}
      <SubmitButton
        pending={pending}
        label={t('submit')}
        busyLabel={t('working')}
      />
    </form>
  );
}
