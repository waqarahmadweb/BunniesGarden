'use client';

import { useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { changePassword } from './actions';

const fields = [
  { name: 'current', autoComplete: 'current-password' },
  { name: 'next', autoComplete: 'new-password' },
  { name: 'again', autoComplete: 'new-password' },
] as const;

export function PasswordForm() {
  const t = useTranslations('Admin.account');
  const [state, action, pending] = useActionState(changePassword, {
    errors: {},
    saved: 0,
  });
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  return (
    <form
      action={action}
      noValidate
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:p-8"
    >
      <h2 className="font-display text-h2">{t('password')}</h2>
      {fields.map((field) => {
        const hint = field.name === 'next' ? t('nextHint') : undefined;
        return (
          <Field
            key={field.name}
            id={field.name}
            label={t(field.name)}
            hint={hint}
            error={error(field.name)}
          >
            <input
              id={field.name}
              name={field.name}
              type="password"
              autoComplete={field.autoComplete}
              dir="ltr"
              aria-describedby={describedBy(
                field.name,
                hint,
                error(field.name),
              )}
              className={inputClass(error(field.name))}
            />
          </Field>
        );
      })}
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton
          pending={pending}
          label={t('save')}
          busyLabel={t('saving')}
        />
        {state.saved > 0 && Object.keys(state.errors).length === 0 && (
          <output className="text-body font-bold text-success motion-safe:animate-pop">
            {t('saved')}
          </output>
        )}
      </div>
    </form>
  );
}
