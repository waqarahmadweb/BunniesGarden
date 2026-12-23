'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { BilingualField } from '@/components/admin/bilingual-field';
import { useSaveForm } from '@/components/admin/use-save-form';
import { Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { cn } from '@/lib/cn';
import { listBabies } from './actions';

// One row per baby, with what differs between them. Breed, birth date,
// drawing and parents come from the litter.
export function BabiesForm({
  litter,
}: {
  litter: { id: string; breed: string; count: number; males: number | null };
}) {
  const t = useTranslations('Admin.babies');
  const tForm = useTranslations('Admin.rabbits.form');
  const locale = useLocale();
  const [state, form, pending] = useSaveForm(listBabies, {
    errors: {},
    saved: 0,
  });
  const [added, setAdded] = useState(() =>
    Array.from({ length: litter.count }, () => true),
  );

  return (
    <form {...form} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={litter.id} />

      {added.map((isAdded, index) => {
        const code = state.errors[index];
        return (
          <fieldset
            // Babies have no id yet; their place is all there is.
            key={index}
            className="grid min-w-0 gap-4 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2"
          >
            <label className="flex cursor-pointer items-center gap-3 font-display text-h3 sm:col-span-2">
              <input
                type="checkbox"
                name={`add-${index}`}
                checked={isAdded}
                onChange={(event) =>
                  setAdded((list) =>
                    list.map((item, at) =>
                      at === index ? event.target.checked : item,
                    ),
                  )
                }
                className="size-5 accent-brand"
              />
              {t('baby', { number: index + 1 })}
            </label>
            {isAdded && (
              <>
                {code && (
                  <p
                    role="alert"
                    className="text-small font-bold text-error sm:col-span-2"
                  >
                    {t(`errors.${code}`)}
                  </p>
                )}
                <Field id={`name-${index}`} label={tForm('name')}>
                  <input
                    id={`name-${index}`}
                    name={`name-${index}`}
                    maxLength={40}
                    className={inputClass(code === 'name' ? code : null)}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field id={`sex-${index}`} label={tForm('sex')}>
                    <select
                      id={`sex-${index}`}
                      name={`sex-${index}`}
                      // The litter's boys first, then its girls.
                      defaultValue={
                        litter.males !== null && index >= litter.males
                          ? 'female'
                          : 'male'
                      }
                      className={inputClass()}
                    >
                      <option value="male">{tForm('male')}</option>
                      <option value="female">{tForm('female')}</option>
                    </select>
                  </Field>
                  <Field id={`price-${index}`} label={tForm('price')}>
                    <input
                      id={`price-${index}`}
                      name={`price-${index}`}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      step={100}
                      dir="ltr"
                      className={inputClass(code === 'price' ? code : null)}
                    />
                  </Field>
                </div>
                <BilingualField
                  name={`color-${index}-`}
                  labelEn={tForm('colorEn')}
                  labelUr={tForm('colorUr')}
                  maxLength={40}
                />
              </>
            )}
          </fieldset>
        );
      })}

      <div className="flex flex-col gap-2 rounded-xl bg-card p-5 shadow-card">
        {(['forSale', 'hide'] as const).map((name) => (
          <label
            key={name}
            className="flex cursor-pointer items-center gap-3 py-1 text-body font-bold"
          >
            <input
              type="checkbox"
              name={name}
              defaultChecked
              className="size-5 shrink-0 accent-brand"
            />
            {t(name)}
          </label>
        ))}
        <p className="text-small text-muted">{t('photosLater')}</p>
        <SubmitButton
          pending={pending}
          label={t('save')}
          busyLabel={t('saving')}
          className={cn(
            'mt-2 self-start',
            added.every((item) => !item) && 'hidden',
          )}
        />
      </div>
    </form>
  );
}
