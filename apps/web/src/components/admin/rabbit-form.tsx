'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { saveRabbit } from '@/app/[locale]/admin/(panel)/rabbits/actions';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import { Link } from '@/i18n/navigation';
import type { AdminRabbit, ParentChoice } from '@/lib/admin/rabbits';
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

const statuses = ['pet', 'for_sale', 'reserved'] as const;

// A field that follows its saved value until the owner changes it, for what a
// sale can change while the form is open. Also gives the saved value it knows.
function useFollowing<Value>(saved: Value) {
  const [known, setKnown] = useState(saved);
  const [value, setValue] = useState(saved);
  if (saved !== known) {
    setKnown(saved);
    if (value === known) setValue(saved);
  }
  return [value, setValue, known] as const;
}

// Add a rabbit, with its photos in the same form.
export function NewRabbitForm({
  newId,
  ...props
}: {
  newId: string;
  parents: ParentChoice[];
  today: string;
}) {
  const id = useNewId(newId);
  return <RabbitForm key={id} newId={id} {...props} />;
}

// Edit a rabbit (its photos are next to the form and save by themselves), or
// the fields for a new one.
export function RabbitForm({
  rabbit,
  saleOrder,
  newId,
  parents,
  today,
}: {
  rabbit?: AdminRabbit;
  // The order this rabbit was sold with, when there is one.
  saleOrder?: string;
  newId?: string;
  parents: ParentChoice[];
  today: string;
}) {
  const t = useTranslations('Admin.rabbits');
  const locale = useLocale();
  const [state, form, pending] = useSaveForm(saveRabbit, {
    errors: {},
    saved: 0,
  });
  const [breed, setBreed] = useState(rabbit?.breed ?? defaultBreed);
  const [coat, setCoat] = useState(rabbit?.coat ?? defaultCoat);
  const [status, setStatus, statusWas] = useFollowing(rabbit?.status ?? 'pet');
  const [quantity, setQuantity] = useFollowing(
    String(Math.max(1, rabbit?.quantity ?? 1)),
  );
  const [uploading, setUploading] = useState(false);
  // Sold with an order: the order has the day and price, and can be undone.
  const inOrder = rabbit?.status === 'sold' && saleOrder !== undefined;
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {rabbit && (
        <>
          <input type="hidden" name="id" value={rabbit.id} />
          {/* The stock this form knows, to notice a sale in the meantime. */}
          <input type="hidden" name="statusWas" value={statusWas} />
          <input type="hidden" name="quantityWas" value={rabbit.quantity} />
        </>
      )}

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
      <BreedField value={breed} onChange={setBreed} error={error('breed')} />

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
        <DatePicker
          id="birthDate"
          name="birthDate"
          today={today}
          max={today}
          defaultValue={rabbit?.birthDate}
          error={error('birthDate')}
          describedby={describedBy('birthDate', undefined, error('birthDate'))}
        />
      </Field>

      {inOrder ? (
        <div className="flex flex-col gap-2">
          <p className="text-body font-bold">{t('form.status')}</p>
          <input type="hidden" name="status" value="sold" />
          <p className="flex flex-wrap items-center gap-3 py-3 text-body">
            {t('status.sold')}
            <Link
              href={`/admin/orders/${saleOrder}`}
              className="font-bold text-brand underline underline-offset-4"
            >
              {t('seeOrder')}
            </Link>
          </p>
        </div>
      ) : (
        <Field id="status" label={t('form.status')}>
          <select
            id="status"
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
            className={inputClass()}
          >
            {(rabbit?.status === 'sold'
              ? ([...statuses, 'sold'] as const)
              : statuses
            ).map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </select>
          {rabbit && rabbit.status !== 'sold' && (
            <Link
              href={`/admin/orders/new?rabbit=${rabbit.id}`}
              className="self-start text-small font-bold text-brand underline underline-offset-4"
            >
              {t('recordSale')}
            </Link>
          )}
        </Field>
      )}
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

      <Field
        id="salePrice"
        label={t('form.salePrice')}
        hint={t('form.salePriceHint')}
        error={error('salePrice')}
      >
        <input
          id="salePrice"
          name="salePrice"
          type="number"
          inputMode="numeric"
          min={0}
          step={100}
          dir="ltr"
          defaultValue={rabbit?.salePrice ?? ''}
          aria-describedby={describedBy(
            'salePrice',
            t('form.salePriceHint'),
            error('salePrice'),
          )}
          className={inputClass(error('salePrice'))}
        />
      </Field>
      {status !== 'sold' && (
        <Field
          id="quantity"
          label={t('form.quantity')}
          hint={t('form.quantityHint')}
          error={error('quantity')}
        >
          <input
            id="quantity"
            name="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            dir="ltr"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            aria-describedby={describedBy(
              'quantity',
              t('form.quantityHint'),
              error('quantity'),
            )}
            className={inputClass(error('quantity'))}
          />
        </Field>
      )}

      <div className="flex flex-col gap-1 sm:col-span-2">
        <label className="flex cursor-pointer items-center gap-3 py-2 text-body font-bold">
          <input
            type="checkbox"
            name="pairOnly"
            defaultChecked={rabbit?.pairOnly}
            aria-describedby="pairOnly-hint"
            className="size-5 accent-brand"
          />
          {t('form.pairOnly')}
        </label>
        <p id="pairOnly-hint" className="text-small text-muted">
          {t('form.pairOnlyHint')}
        </p>
      </div>

      {status === 'sold' && !inOrder && (
        <>
          <Field id="soldOn" label={t('form.soldOn')}>
            <DatePicker
              id="soldOn"
              name="soldOn"
              today={today}
              max={today}
              defaultValue={rabbit?.soldOn ?? today}
            />
          </Field>
          <Field
            id="soldPrice"
            label={t('form.soldPrice')}
            hint={t('form.soldPriceHint')}
          >
            <input
              id="soldPrice"
              name="soldPrice"
              type="number"
              inputMode="numeric"
              min={0}
              step={100}
              dir="ltr"
              defaultValue={rabbit?.soldPrice ?? ''}
              aria-describedby="soldPrice-hint"
              className={inputClass()}
            />
          </Field>
        </>
      )}

      <BilingualField
        name="color"
        labelEn={t('form.colorEn')}
        labelUr={t('form.colorUr')}
        en={rabbit?.colorEn}
        ur={rabbit?.colorUr}
        maxLength={40}
        error={error('color')}
      />
      <BilingualField
        name="about"
        labelEn={t('form.aboutEn')}
        labelUr={t('form.aboutUr')}
        en={rabbit?.aboutEn}
        ur={rabbit?.aboutUr}
        rows={3}
        maxLength={600}
      />
      <fieldset className="flex flex-wrap gap-x-6 gap-y-1 sm:col-span-2">
        <legend className="mb-1 text-body font-bold">{t('form.health')}</legend>
        {(['vaccinated', 'dewormed', 'litterTrained'] as const).map((name) => (
          <label
            key={name}
            className="flex cursor-pointer items-center gap-3 py-2 text-body"
          >
            <input
              type="checkbox"
              name={name}
              defaultChecked={rabbit?.[name]}
              className="size-5 accent-brand"
            />
            {t(`form.${name}`)}
          </label>
        ))}
      </fieldset>
      <ParentFields
        choices={parents}
        motherId={rabbit?.motherId}
        fatherId={rabbit?.fatherId}
      />
      <CoatField breed={breed} value={coat} onChange={setCoat} />

      {newId && (
        <>
          <input type="hidden" name="newId" value={newId} />
          <PhotoManager owner="rabbit" id={newId} draft onBusy={setUploading} />
        </>
      )}

      {error('stock') && (
        <p
          role="alert"
          className="rounded-lg bg-error-soft p-3 text-small font-bold text-error sm:col-span-2"
        >
          {error('stock')}
        </p>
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
