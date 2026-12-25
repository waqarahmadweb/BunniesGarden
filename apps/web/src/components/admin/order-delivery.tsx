'use client';

import { useTranslations } from 'next-intl';
import { saveOrderDelivery } from '@/app/[locale]/admin/(panel)/orders/actions';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { useSaveForm } from './use-save-form';

// What was paid in advance, and how and when the buyer gets the rabbit.
export function OrderDelivery({
  id,
  today,
  saved,
}: {
  id: string;
  today: string;
  saved: {
    advance: number;
    way: 'pickup' | 'delivery' | null;
    deliverOn: string | null;
    note: string;
  };
}) {
  const t = useTranslations('Admin.orders');
  const [state, form, pending] = useSaveForm(saveOrderDelivery, {
    errors: {},
    saved: 0,
  });
  const advanceError = state.errors.advance ? t('advanceError') : null;
  const dayError = state.errors.deliverOn ? t('deliverOnError') : null;

  return (
    <form {...form} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="id" value={id} />
      <Field id="advance" label={t('advanceField')} error={advanceError}>
        <input
          id="advance"
          name="advance"
          type="number"
          inputMode="numeric"
          min={0}
          step={100}
          dir="ltr"
          defaultValue={saved.advance || ''}
          aria-describedby={describedBy('advance', undefined, advanceError)}
          className={inputClass(advanceError)}
        />
      </Field>
      <Field id="deliveryWay" label={t('way')}>
        <select
          id="deliveryWay"
          name="deliveryWay"
          defaultValue={saved.way ?? ''}
          className={inputClass()}
        >
          <option value="">{t('ways.none')}</option>
          <option value="pickup">{t('ways.pickup')}</option>
          <option value="delivery">{t('ways.delivery')}</option>
        </select>
      </Field>
      <Field
        id="deliverOn"
        label={t('deliverOn')}
        error={dayError}
        className="sm:col-span-2"
      >
        <DatePicker
          id="deliverOn"
          name="deliverOn"
          today={today}
          defaultValue={saved.deliverOn ?? ''}
          optional
          error={dayError}
          describedby={describedBy('deliverOn', undefined, dayError)}
        />
      </Field>
      <Field
        id="deliveryNote"
        label={t('deliveryNote')}
        hint={t('deliveryNoteHint')}
        className="sm:col-span-2"
      >
        <textarea
          id="deliveryNote"
          name="deliveryNote"
          dir="auto"
          rows={3}
          maxLength={500}
          defaultValue={saved.note}
          aria-describedby="deliveryNote-hint"
          className={inputClass()}
        />
      </Field>
      <div className="flex items-center gap-4 sm:col-span-2">
        <SubmitButton
          pending={pending}
          label={t('saveDelivery')}
          busyLabel={t('savingNote')}
        />
        {state.saved > 0 && Object.keys(state.errors).length === 0 && (
          <output className="text-body font-bold text-success motion-safe:animate-pop">
            {t('savedNote')}
          </output>
        )}
      </div>
    </form>
  );
}
