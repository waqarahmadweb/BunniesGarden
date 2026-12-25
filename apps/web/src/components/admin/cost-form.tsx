'use client';

import { useTranslations } from 'next-intl';
import { addCost } from '@/app/[locale]/admin/(panel)/costs/actions';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { useSaveForm } from './use-save-form';

const kinds = ['feed', 'vet', 'other'] as const;

// Write in one cost: what for, how much and when.
export function CostForm({ today }: { today: string }) {
  const t = useTranslations('Admin.costs');
  const [state, form, pending] = useSaveForm(addCost, { errors: {}, saved: 0 });
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <Field id="kind" label={t('kind')}>
        <select id="kind" name="kind" className={inputClass()}>
          {kinds.map((kind) => (
            <option key={kind} value={kind}>
              {t(`kinds.${kind}`)}
            </option>
          ))}
        </select>
      </Field>
      <Field id="amount" label={t('amount')} error={error('amount')}>
        <input
          id="amount"
          name="amount"
          type="number"
          inputMode="numeric"
          min={1}
          dir="ltr"
          aria-describedby={describedBy('amount', undefined, error('amount'))}
          className={inputClass(error('amount'))}
        />
      </Field>
      <Field id="spentOn" label={t('spentOn')} error={error('spentOn')}>
        <DatePicker
          id="spentOn"
          name="spentOn"
          today={today}
          max={today}
          defaultValue={today}
          error={error('spentOn')}
          describedby={describedBy('spentOn', undefined, error('spentOn'))}
        />
      </Field>
      <Field id="note" label={t('note')}>
        <input
          id="note"
          name="note"
          dir="auto"
          maxLength={200}
          className={inputClass()}
        />
      </Field>
      <div className="sm:col-span-2">
        <SubmitButton
          pending={pending}
          label={t('save')}
          busyLabel={t('saving')}
        />
      </div>
    </form>
  );
}
