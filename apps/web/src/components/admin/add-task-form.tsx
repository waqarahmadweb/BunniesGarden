'use client';

import { useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { addTask } from '@/app/[locale]/admin/(panel)/care/actions';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { CareTaskFields } from './care-task-fields';

export function AddTaskForm({
  rabbits,
  defaultFor,
  today,
}: {
  rabbits: { id: string; name: string }[];
  defaultFor: string;
  today: string;
}) {
  const t = useTranslations('Admin.care');
  const [state, action, pending] = useActionState(addTask, {
    ok: false,
    done: 0,
    errors: {},
  });
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  return (
    // A new key after each success clears the form for the next task.
    <form
      key={state.done}
      action={action}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-6"
    >
      <h2 className="font-display text-h2 sm:col-span-2">{t('add.title')}</h2>
      <CareTaskFields
        prefix="new-"
        rabbits={rabbits}
        errors={state.errors}
        target={defaultFor}
      />
      <Field id="lastDone" label={t('add.lastDone')} error={error('lastDone')}>
        <DatePicker
          id="lastDone"
          name="lastDone"
          today={today}
          max={today}
          optional
          error={error('lastDone')}
          describedby={describedBy('lastDone', undefined, error('lastDone'))}
        />
      </Field>
      <SubmitButton
        pending={pending}
        label={t('add.submit')}
        busyLabel={t('add.working')}
        className="sm:col-span-2 sm:justify-self-start"
      />
    </form>
  );
}
