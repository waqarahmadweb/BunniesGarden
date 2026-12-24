'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { savePair } from '@/app/[locale]/admin/(panel)/pairs/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import type { AdminPair, PairChoice } from '@/lib/admin/pairs';
import { areRelated, pairPrices } from '@/lib/rabbits';
import { BilingualField } from './bilingual-field';
import { PhotoManager } from './photo-manager';
import { useNewId, useSaveForm } from './use-save-form';

// Add a pair, with its photos in the same form.
export function NewPairForm({
  newId,
  choices,
}: {
  newId: string;
  choices: PairChoice[];
}) {
  const id = useNewId(newId);
  return <PairForm key={id} newId={id} choices={choices} />;
}

// A ready-made pair: a boy, a girl and their price together.
// The price line shows the two bought one by one and what the buyer saves.
export function PairForm({
  pair,
  newId,
  choices,
}: {
  pair?: Pick<
    AdminPair,
    'id' | 'maleId' | 'femaleId' | 'price' | 'aboutEn' | 'aboutUr'
  >;
  newId?: string;
  choices: PairChoice[];
}) {
  const t = useTranslations('Admin.pairs');
  const tStatus = useTranslations('Admin.rabbits.status');
  const format = useFormatter();
  const locale = useLocale();
  const money = (value: number) => format.number(value, 'money');
  const [state, form, pending] = useSaveForm(savePair, {
    errors: {},
    saved: 0,
  });
  const [uploading, setUploading] = useState(false);
  const [boy, setBoy] = useState(pair?.maleId ?? '');
  const [girl, setGirl] = useState(pair?.femaleId ?? '');
  const [price, setPrice] = useState(String(pair?.price ?? ''));
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  const male = choices.find((rabbit) => rabbit.id === boy);
  const female = choices.find((rabbit) => rabbit.id === girl);
  const label = (rabbit: PairChoice) =>
    rabbit.status === 'for_sale'
      ? `${rabbit.name}, ${money(rabbit.price)}`
      : `${rabbit.name}, ${money(rabbit.price)} (${tStatus(rabbit.status)})`;

  const picker = (
    field: 'boy' | 'girl',
    sex: 'male' | 'female',
    value: string,
    onChange: (value: string) => void,
  ) => (
    <Field id={field} label={t(`form.${field}`)} error={error(field)}>
      <select
        id={field}
        name={field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={describedBy(field, undefined, error(field))}
        className={inputClass(error(field))}
      >
        <option value="">{t('form.pick')}</option>
        {choices
          .filter((rabbit) => rabbit.sex === sex)
          .map((rabbit) => (
            <option key={rabbit.id} value={rabbit.id}>
              {label(rabbit)}
            </option>
          ))}
      </select>
    </Field>
  );

  const typed = Math.round(Number(price));
  // What the shop will show, as it is typed.
  const shown =
    male && female ? pairPrices(typed > 0 ? typed : null, male, female) : null;
  const hint = [
    t('form.priceHint'),
    shown && t('form.shopShows', { price: money(shown.price) }),
    shown &&
      shown.saving > 0 &&
      t('form.insteadOf', { before: money(shown.before) }),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {pair && <input type="hidden" name="id" value={pair.id} />}

      {picker('boy', 'male', boy, setBoy)}
      {picker('girl', 'female', girl, setGirl)}

      {male && female && areRelated(male, female) && (
        <p className="rounded-lg bg-warning-soft p-3 text-small font-bold text-warning sm:col-span-2">
          {t('related')}
        </p>
      )}

      <Field
        id="price"
        label={t('form.price')}
        hint={hint}
        error={error('price')}
        className="sm:col-span-2"
      >
        <input
          id="price"
          name="price"
          type="number"
          inputMode="numeric"
          min={0}
          step={100}
          dir="ltr"
          value={price}
          onChange={(event) => setPrice(event.target.value)}
          aria-describedby={describedBy('price', hint, error('price'))}
          className={inputClass(error('price'))}
        />
      </Field>

      <BilingualField
        name="about"
        labelEn={t('form.aboutEn')}
        labelUr={t('form.aboutUr')}
        en={pair?.aboutEn}
        ur={pair?.aboutUr}
        rows={3}
        maxLength={600}
      />

      {newId && (
        <>
          <input type="hidden" name="newId" value={newId} />
          <PhotoManager owner="pair" id={newId} draft onBusy={setUploading} />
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
