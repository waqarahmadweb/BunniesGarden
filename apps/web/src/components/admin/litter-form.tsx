'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { saveLitter } from '@/app/[locale]/admin/(panel)/litters/actions';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import type { AdminLitter } from '@/lib/admin/litters';
import type { ParentChoice } from '@/lib/admin/rabbits';
import { BilingualField } from './bilingual-field';
import {
  BreedField,
  CoatField,
  defaultBreed,
  defaultCoat,
} from './breed-fields';
import { ParentFields } from './parent-fields';
import { PhotoManager } from './photo-manager';
import { useNewId, useSaveForm } from './use-save-form';

// Add a litter, with its photos in the same form.
export function NewLitterForm({
  newId,
  ...props
}: {
  newId: string;
  parents: ParentChoice[];
  today: string;
}) {
  const id = useNewId(newId);
  return <LitterForm key={id} newId={id} {...props} />;
}

// A litter on the way: breed, how many, born and ready dates, and whether
// the shop shows it.
export function LitterForm({
  litter,
  newId,
  parents,
  today,
}: {
  litter?: AdminLitter;
  newId?: string;
  parents: ParentChoice[];
  today: string;
}) {
  const t = useTranslations('Admin.litters');
  const locale = useLocale();
  const [state, form, pending] = useSaveForm(saveLitter, {
    errors: {},
    saved: 0,
  });
  const [breed, setBreed] = useState(litter?.breed ?? defaultBreed);
  const [coat, setCoat] = useState(litter?.coat ?? defaultCoat);
  const [uploading, setUploading] = useState(false);
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  const date = (field: 'birthDate' | 'readyDate', max?: string) => (
    <Field id={field} label={t(`form.${field}`)} error={error(field)}>
      <DatePicker
        id={field}
        name={field}
        today={today}
        max={max}
        defaultValue={litter?.[field]}
        error={error(field)}
        describedby={describedBy(field, undefined, error(field))}
      />
    </Field>
  );

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {litter && <input type="hidden" name="id" value={litter.id} />}

      <BreedField value={breed} onChange={setBreed} error={error('breed')} />
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-3 items-end gap-3">
          {(['count', 'males', 'females'] as const).map((field) => {
            const code = field === 'count' ? 'count' : 'sexes';
            return (
              <Field key={field} id={field} label={t(`form.${field}`)}>
                <input
                  id={field}
                  name={field}
                  type="number"
                  inputMode="numeric"
                  min={field === 'count' ? 1 : 0}
                  max={20}
                  dir="ltr"
                  defaultValue={litter?.[field] ?? ''}
                  aria-describedby={describedBy(
                    'count',
                    t('form.sexesHint'),
                    error(code),
                  )}
                  className={inputClass(error(code))}
                />
              </Field>
            );
          })}
        </div>
        <p id="count-hint" className="text-small text-muted">
          {t('form.sexesHint')}
        </p>
        {(error('count') ?? error('sexes')) && (
          <p id="count-error" className="text-small font-bold text-error">
            {error('count') ?? error('sexes')}
          </p>
        )}
      </div>

      {date('birthDate', today)}
      {date('readyDate')}

      <BilingualField
        name="note"
        labelEn={t('form.noteEn')}
        labelUr={t('form.noteUr')}
        en={litter?.noteEn}
        ur={litter?.noteUr}
        rows={3}
        maxLength={400}
      />
      <ParentFields
        choices={parents}
        motherId={litter?.motherId}
        fatherId={litter?.fatherId}
      />
      <CoatField breed={breed} value={coat} onChange={setCoat} />
      <label className="flex cursor-pointer items-center gap-3 py-2 text-body font-bold sm:col-span-2">
        <input
          type="checkbox"
          name="visible"
          defaultChecked={litter?.visible ?? true}
          className="size-5 accent-brand"
        />
        {t('form.visible')}
      </label>

      {newId && (
        <>
          <input type="hidden" name="newId" value={newId} />
          <PhotoManager owner="litter" id={newId} draft onBusy={setUploading} />
        </>
      )}

      <div className="flex items-center gap-4 sm:col-span-2">
        <SubmitButton
          pending={pending || uploading}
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
