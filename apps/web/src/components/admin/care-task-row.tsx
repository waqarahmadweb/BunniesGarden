'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useActionState, useState } from 'react';
import {
  deleteTask,
  markDone,
  updateTask,
} from '@/app/[locale]/admin/(panel)/care/actions';
import { CheckIcon } from '@/components/ui/icons';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { cn } from '@/lib/cn';
import type { CareStatus } from '@/lib/care';
import { CareTaskFields } from './care-task-fields';

type Task = {
  id: string;
  title: string;
  rabbitId: string | null;
  rabbitName: string | null;
  everyDays: number;
  lastDoneOn: string | null;
  daysLeft: number;
  status: CareStatus;
  logs: { id: string; doneOn: string; note: string }[];
};

const tone: Record<CareStatus, { card: string; pill: string }> = {
  overdue: { card: 'border-error bg-error-soft', pill: 'bg-error text-white' },
  today: {
    card: 'border-warning bg-warning-soft',
    pill: 'bg-warning text-white',
  },
  soon: { card: 'border-border bg-card', pill: 'bg-accent-soft text-ink' },
  ok: { card: 'border-border bg-card', pill: 'bg-meadow text-brand' },
};

// One care task: who it is for, when it is due, and "Done" to log it.
export function CareTaskRow({
  task,
  rabbits,
  today,
}: {
  task: Task;
  rabbits: { id: string; name: string }[];
  today: string;
}) {
  const t = useTranslations('Admin.care');
  const format = useFormatter();
  const day = (value: string) => format.dateTime(new Date(value), 'long');
  const [open, setOpen] = useState<
    'done' | 'history' | 'edit' | 'delete' | null
  >(null);
  const [state, action, pending] = useActionState(
    async (previous: Parameters<typeof markDone>[0], data: FormData) => {
      const next = await markDone(previous, data);
      if (next.ok) setOpen(null);
      return next;
    },
    { ok: false, done: 0, errors: {} },
  );
  const [edited, edit, editing] = useActionState(
    async (previous: Parameters<typeof updateTask>[0], data: FormData) => {
      const next = await updateTask(previous, data);
      if (next.ok) setOpen(null);
      return next;
    },
    { ok: false, done: 0, errors: {} },
  );
  const dateError = state.errors.doneOn
    ? t(`errors.${state.errors.doneOn}`)
    : null;

  const due =
    task.status === 'overdue'
      ? t('late', { days: -task.daysLeft })
      : task.status === 'today'
        ? t('dueToday')
        : t('dueIn', { days: task.daysLeft });

  return (
    <li
      className={cn(
        'rounded-xl border-2 p-4 shadow-card motion-safe:animate-pop sm:p-5',
        tone[task.status].card,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-small font-bold text-muted">
            {task.rabbitName ?? t('room')}
          </p>
          <h3 className="font-display text-h3">{task.title}</h3>
          <p className="text-small text-muted">
            {t('every', { days: task.everyDays })} ·{' '}
            {task.lastDoneOn
              ? t('lastDone', { date: day(task.lastDoneOn) })
              : t('never')}
          </p>
        </div>
        <span
          className={cn(
            'rounded-full px-3 py-1 text-small font-bold',
            tone[task.status].pill,
          )}
        >
          {due}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setOpen(open === 'done' ? null : 'done')}
          aria-expanded={open === 'done'}
          className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-body font-bold text-white"
        >
          <CheckIcon className="size-5" />
          {t('done')}
        </button>
        <button
          type="button"
          onClick={() => setOpen(open === 'history' ? null : 'history')}
          aria-expanded={open === 'history'}
          className="rounded-full bg-card px-4 py-2.5 text-small font-bold ring-1 ring-border"
        >
          {t('history')} ({task.logs.length})
        </button>
        <button
          type="button"
          onClick={() => setOpen(open === 'edit' ? null : 'edit')}
          aria-expanded={open === 'edit'}
          className="rounded-full bg-card px-4 py-2.5 text-small font-bold ring-1 ring-border"
        >
          {t('edit')}
        </button>
        <button
          type="button"
          onClick={() => setOpen(open === 'delete' ? null : 'delete')}
          className="ms-auto text-small font-bold text-muted underline underline-offset-4"
        >
          {t('delete')}
        </button>
      </div>

      {open === 'done' && (
        <form
          action={action}
          className="mt-4 grid gap-4 rounded-lg bg-card p-4 motion-safe:animate-pop sm:grid-cols-2"
        >
          <input type="hidden" name="taskId" value={task.id} />
          <Field id={`doneOn-${task.id}`} label={t('doneOn')} error={dateError}>
            <DatePicker
              id={`doneOn-${task.id}`}
              name="doneOn"
              today={today}
              max={today}
              defaultValue={today}
              error={dateError}
              describedby={describedBy(
                `doneOn-${task.id}`,
                undefined,
                dateError,
              )}
            />
          </Field>
          <Field id={`note-${task.id}`} label={t('note')}>
            <input
              id={`note-${task.id}`}
              name="note"
              maxLength={300}
              className={inputClass()}
            />
          </Field>
          <div className="flex gap-3 sm:col-span-2">
            <SubmitButton
              pending={pending}
              label={t('save')}
              busyLabel={t('saving')}
            />
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="rounded-full px-5 py-3 text-body font-bold"
            >
              {t('cancel')}
            </button>
          </div>
        </form>
      )}

      {open === 'edit' && (
        <form
          action={edit}
          className="mt-4 grid gap-4 rounded-lg bg-card p-4 motion-safe:animate-pop sm:grid-cols-2"
        >
          <input type="hidden" name="taskId" value={task.id} />
          <CareTaskFields
            prefix={`${task.id}-`}
            rabbits={rabbits}
            errors={edited.errors}
            title={task.title}
            target={task.rabbitId ?? 'room'}
            everyDays={task.everyDays}
          />
          <div className="flex gap-3 sm:col-span-2">
            <SubmitButton
              pending={editing}
              label={t('save')}
              busyLabel={t('saving')}
            />
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="rounded-full px-5 py-3 text-body font-bold"
            >
              {t('cancel')}
            </button>
          </div>
        </form>
      )}

      {open === 'history' && (
        <div className="mt-4 rounded-lg bg-card p-4 motion-safe:animate-pop">
          {task.logs.length === 0 ? (
            <p className="text-small text-muted">{t('noHistory')}</p>
          ) : (
            <ol className="flex flex-col gap-2">
              {task.logs.map((log) => (
                <li key={log.id} className="flex flex-wrap gap-x-3 text-small">
                  <span className="font-bold">{day(log.doneOn)}</span>
                  {log.note && <span className="text-muted">{log.note}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {open === 'delete' && (
        <form
          action={deleteTask}
          className="mt-4 flex flex-wrap items-center gap-3 motion-safe:animate-pop"
        >
          <input type="hidden" name="taskId" value={task.id} />
          <button
            type="submit"
            className="rounded-full bg-error px-5 py-2.5 text-body font-bold text-white"
          >
            {t('deleteSure')}
          </button>
          <button
            type="button"
            onClick={() => setOpen(null)}
            className="rounded-full px-5 py-2.5 text-body font-bold"
          >
            {t('cancel')}
          </button>
        </form>
      )}
    </li>
  );
}
