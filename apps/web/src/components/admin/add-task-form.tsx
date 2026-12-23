'use client';

import { useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { addTask } from '@/app/[locale]/admin/(panel)/care/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';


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
      <Field id="title" label={t('add.name')} error={error('title')}>
        <input
          id="title"
          name="title"
          maxLength={80}
          placeholder={t('add.namePlaceholder')}
          aria-describedby={describedBy('title', undefined, error('title'))}
          className={inputClass(error('title'))}
        />
      </Field>
      <Field id="for" label={t('add.for')} error={error('for')}>
        <select
          id="for"
          name="for"
          defaultValue={defaultFor}
          aria-describedby={describedBy('for', undefined, error('for'))}
          className={inputClass(error('for'))}
        >
          <option value="room">{t('room')}</option>
          {rabbits.map((rabbit) => (
            <option key={rabbit.id} value={rabbit.id}>
              {rabbit.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id="every" label={t('add.every')} error={error('every')}>
        <input
          id="every"
          name="every"
          type="number"
          inputMode="numeric"
          min={1}
          max={365}
          defaultValue={7}
          aria-describedby={describedBy('every', undefined, error('every'))}
          className={inputClass(error('every'))}
        />
      </Field>
      <Field id="lastDone" label={t('add.lastDone')} error={error('lastDone')}>
        <input
          id="lastDone"
          name="lastDone"
          type="date"
          max={today}
          aria-describedby={describedBy(
            'lastDone',
            undefined,
            error('lastDone'),
          )}
          className={inputClass(error('lastDone'))}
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
