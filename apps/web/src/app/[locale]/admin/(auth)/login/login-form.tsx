'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { signIn } from './actions';

export function LoginForm() {
  const t = useTranslations('Admin.login');
  const locale = useLocale();
  const [state, action, pending] = useActionState(signIn, { error: null });
  const error = state.error ? t(`errors.${state.error}`) : null;

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Field id="email" label={t('email')}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          dir="ltr"
          className={inputClass(error)}
        />
      </Field>
      <Field id="password" label={t('password')} error={error}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          dir="ltr"
          aria-describedby={error ? 'password-error' : undefined}
          className={inputClass(error)}
        />
      </Field>
      <SubmitButton
        pending={pending}
        label={t('submit')}
        busyLabel={t('working')}
      />
    </form>
  );
}
