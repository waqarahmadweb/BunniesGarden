'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useActionState } from 'react';
import { saveRabbit } from '@/app/[locale]/admin/(panel)/rabbits/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import type { AdminRabbit } from '@/lib/admin/rabbits';

const statuses = ['pet', 'for_sale', 'reserved', 'sold'] as const;

// Add or edit a rabbit. Photos come with the upload step.
export function RabbitForm({
  rabbit,
  today,
}: {
  rabbit?: AdminRabbit;
  today: string;
}) {
  const t = useTranslations('Admin.rabbits');
  const tPhotos = useTranslations('Admin.photos');
  const locale = useLocale();
  const [state, action, pending] = useActionState(saveRabbit, {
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
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {rabbit && <input type="hidden" name="id" value={rabbit.id} />}

      <Field id="name" label={t('form.name')} error={error('name')}>
        <input
          id="name"
          name="name"
          defaultValue={rabbit?.name}
          maxLength={40}
          aria-describedby={describedBy('name', undefined, error('name'))}
          className={inputClass(error('name'))}
        />
      </Field>
      <Field id="breed" label={t('form.breed')} error={error('breed')}>
        <input
          id="breed"
          name="breed"
          defaultValue={rabbit?.breed}
          maxLength={60}
          aria-describedby={describedBy('breed', undefined, error('breed'))}
          className={inputClass(error('breed'))}
        />
      </Field>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-body font-bold">{t('form.sex')}</legend>
        <div className="flex gap-2">
          {(['male', 'female'] as const).map((sex) => (
            <label
              key={sex}
              className="flex-1 cursor-pointer rounded-full bg-chip px-4 py-3 text-center text-body font-bold has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input
                type="radio"
                name="sex"
                value={sex}
                defaultChecked={(rabbit?.sex ?? 'male') === sex}
                className="sr-only"
              />
              {sex === 'male' ? `♂ ${t('form.male')}` : `♀ ${t('form.female')}`}
            </label>
          ))}
        </div>
      </fieldset>
      <Field
        id="birthDate"
        label={t('form.birthDate')}
        error={error('birthDate')}
      >
        <input
          id="birthDate"
          name="birthDate"
          type="date"
          max={today}
          defaultValue={rabbit?.birthDate}
          aria-describedby={describedBy(
            'birthDate',
            undefined,
            error('birthDate'),
          )}
          className={inputClass(error('birthDate'))}
        />
      </Field>

      <Field id="status" label={t('form.status')}>
        <select
          id="status"
          name="status"
          defaultValue={rabbit?.status ?? 'pet'}
          className={inputClass()}
        >
          {statuses.map((status) => (
            <option key={status} value={status}>
              {t(`status.${status}`)}
            </option>
          ))}
        </select>
      </Field>
      <Field
        id="price"
        label={t('form.price')}
        hint={t('form.priceHint')}
        error={error('price')}
      >
        <input
          id="price"
          name="price"
          type="number"
          inputMode="numeric"
          min={0}
          step={100}
          dir="ltr"
          defaultValue={rabbit?.price ?? ''}
          aria-describedby={describedBy(
            'price',
            t('form.priceHint'),
            error('price'),
          )}
          className={inputClass(error('price'))}
        />
      </Field>

      <Field id="colorEn" label={t('form.colorEn')} error={error('color')}>
        <input
          id="colorEn"
          name="colorEn"
          lang="en"
          dir="ltr"
          defaultValue={rabbit?.colorEn}
          maxLength={40}
          aria-describedby={describedBy('colorEn', undefined, error('color'))}
          className={inputClass(error('color'))}
        />
      </Field>
      <Field id="colorUr" label={t('form.colorUr')}>
        <input
          id="colorUr"
          name="colorUr"
          lang="ur"
          dir="rtl"
          defaultValue={rabbit?.colorUr}
          maxLength={40}
          className={inputClass()}
        />
      </Field>

      <Field id="aboutEn" label={t('form.aboutEn')}>
        <textarea
          id="aboutEn"
          name="aboutEn"
          lang="en"
          dir="ltr"
          rows={3}
          maxLength={600}
          defaultValue={rabbit?.aboutEn}
          className={inputClass()}
        />
      </Field>
      <Field id="aboutUr" label={t('form.aboutUr')}>
        <textarea
          id="aboutUr"
          name="aboutUr"
          lang="ur"
          dir="rtl"
          rows={3}
          maxLength={600}
          defaultValue={rabbit?.aboutUr}
          className={inputClass()}
        />
      </Field>

      <Field id="coat" label={t('form.coat')} hint={t('form.coatHint')}>
        <input
          id="coat"
          name="coat"
          type="color"
          defaultValue={rabbit?.coat ?? '#d9b48f'}
          aria-describedby="coat-hint"
          className="h-12 w-24 cursor-pointer rounded-lg border-2 border-field bg-card p-1"
        />
      </Field>
      <label className="flex cursor-pointer items-center gap-3 self-end py-3 text-body font-bold">
        <input
          type="checkbox"
          name="lop"
          defaultChecked={rabbit?.lop}
          className="size-5 accent-brand"
        />
        {t('form.lop')}
      </label>

      {/* Photos need the rabbit saved first: they go in its own folder. */}
      {!rabbit && (
        <p className="rounded-lg bg-meadow p-3 text-small text-muted sm:col-span-2">
          {tPhotos('saveFirst')}
        </p>
      )}

      <div className="flex items-center gap-4 sm:col-span-2">
        <SubmitButton
          pending={pending}
          label={t('form.save')}
          busyLabel={t('form.saving')}
        />
        {state.saved > 0 && Object.keys(state.errors).length === 0 && (
          <output className="text-body font-bold text-success motion-safe:animate-pop">
            {t('form.saved')}
          </output>
        )}
      </div>
    </form>
  );
}
