'use client';

import { useTranslations } from 'next-intl';
import { saveOrderNote } from '@/app/[locale]/admin/(panel)/orders/actions';
import { Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { useSaveForm } from './use-save-form';

// The owner's own note on an order, for example "will pay on Friday".
export function OrderNote({ id, note }: { id: string; note: string }) {
  const t = useTranslations('Admin.orders');
  const [state, form, pending] = useSaveForm(saveOrderNote, { saved: 0 });

  return (
    <form {...form} className="flex flex-col gap-3">
      <input type="hidden" name="id" value={id} />
      <Field id="adminNote" label={t('adminNote')} hint={t('adminNoteHint')}>
        <textarea
          id="adminNote"
          name="adminNote"
          dir="auto"
          rows={3}
          maxLength={1000}
          defaultValue={note}
          aria-describedby="adminNote-hint"
          className={inputClass()}
        />
      </Field>
      <div className="flex items-center gap-4">
        <SubmitButton
          pending={pending}
          label={t('saveNote')}
          busyLabel={t('savingNote')}
        />
        {state.saved > 0 && (
          <output className="text-body font-bold text-success motion-safe:animate-pop">
            {t('savedNote')}
          </output>
        )}
      </div>
    </form>
  );
}
