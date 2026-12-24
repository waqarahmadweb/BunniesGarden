'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { addSale } from '@/app/[locale]/admin/(panel)/orders/actions';
import { sexSymbol } from '@/components/rabbits/sex';
import { DatePicker } from '@/components/ui/date-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import type { SaleChoices } from '@/lib/admin/orders';
import { useSaveForm } from './use-save-form';

type Choice = SaleChoices['rabbits'][number];

// Write in a sale made outside the site: what was sold, for how much, and who
// bought it, if known.
export function SaleForm({
  choices,
  picked,
  today,
}: {
  choices: SaleChoices;
  picked: { rabbit: string; boy: string; girl: string };
  today: string;
}) {
  const t = useTranslations('Admin.sale');
  const tStatus = useTranslations('Admin.rabbits.status');
  const format = useFormatter();
  const locale = useLocale();
  const [state, form, pending] = useSaveForm(addSale, { errors: {}, saved: 0 });
  const [kind, setKind] = useState<'rabbit' | 'pair'>(
    picked.boy || picked.girl ? 'pair' : 'rabbit',
  );
  const [ids, setIds] = useState(picked);
  const [quantity, setQuantity] = useState('1');
  // Null until the owner types a price: then it follows what is picked.
  const [typed, setTyped] = useState<string | null>(null);
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  const find = (id: string) =>
    choices.rabbits.find((rabbit) => rabbit.id === id);
  const rabbit = find(ids.rabbit);
  const boy = find(ids.boy);
  const girl = find(ids.girl);
  const ready = choices.pairs.find(
    (pair) => pair.maleId === boy?.id && pair.femaleId === girl?.id,
  );
  const usual =
    kind === 'rabbit'
      ? (rabbit?.price ?? 0) * (Number(quantity) || 1)
      : Math.min(
          ready?.price ?? Infinity,
          (boy?.price ?? 0) + (girl?.price ?? 0),
        );

  const label = (choice: Choice) =>
    [
      `${sexSymbol[choice.sex]} ${choice.name}`,
      choice.breed,
      choice.price > 0 && format.number(choice.price, 'money'),
      choice.free > 1 && t('here', { count: choice.free }),
      choice.status !== 'for_sale' && tStatus(choice.status),
    ]
      .filter(Boolean)
      .join(', ');

  const picker = (field: keyof typeof ids, sex?: Choice['sex']) => (
    <Field id={field} label={t(field)} error={error(field)}>
      <select
        id={field}
        name={field}
        value={ids[field]}
        onChange={(event) => {
          setIds((current) => ({ ...current, [field]: event.target.value }));
          setQuantity('1');
        }}
        aria-describedby={describedBy(field, undefined, error(field))}
        className={inputClass(error(field))}
      >
        <option value="">{t('pick')}</option>
        {choices.rabbits
          .filter((choice) => !sex || choice.sex === sex)
          .map((choice) => (
            <option key={choice.id} value={choice.id}>
              {label(choice)}
            </option>
          ))}
      </select>
    </Field>
  );

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-body font-bold">{t('what')}</legend>
        <div className="flex gap-2">
          {(['rabbit', 'pair'] as const).map((option) => (
            <label
              key={option}
              className="flex-1 cursor-pointer rounded-full bg-chip px-4 py-3 text-center text-body font-bold has-checked:bg-brand has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
            >
              <input
                type="radio"
                name="kind"
                value={option}
                checked={kind === option}
                onChange={() => setKind(option)}
                className="sr-only"
              />
              {t(`kind.${option}`)}
            </label>
          ))}
        </div>
      </fieldset>

      {kind === 'rabbit' ? (
        <>
          {picker('rabbit')}
          <Field
            id="quantity"
            label={t('quantity')}
            hint={rabbit && t('here', { count: rabbit.free })}
            error={error('quantity')}
          >
            <input
              id="quantity"
              name="quantity"
              type="number"
              inputMode="numeric"
              min={1}
              max={rabbit?.free ?? 1}
              dir="ltr"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              aria-describedby={describedBy(
                'quantity',
                rabbit && t('here', { count: rabbit.free }),
                error('quantity'),
              )}
              className={inputClass(error('quantity'))}
            />
          </Field>
        </>
      ) : (
        <>
          {picker('boy', 'male')}
          {picker('girl', 'female')}
        </>
      )}

      <Field
        id="price"
        label={t('price')}
        hint={t('priceHint')}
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
          value={typed ?? (usual > 0 ? String(usual) : '')}
          onChange={(event) => setTyped(event.target.value)}
          aria-describedby={describedBy(
            'price',
            t('priceHint'),
            error('price'),
          )}
          className={inputClass(error('price'))}
        />
      </Field>
      <Field id="soldOn" label={t('soldOn')} error={error('soldOn')}>
        <DatePicker
          id="soldOn"
          name="soldOn"
          today={today}
          max={today}
          defaultValue={today}
          error={error('soldOn')}
          describedby={describedBy('soldOn', undefined, error('soldOn'))}
        />
      </Field>

      <h2 className="font-display text-h3 sm:col-span-2">{t('buyer')}</h2>
      <Field id="name" label={t('name')}>
        <input id="name" name="name" maxLength={60} className={inputClass()} />
      </Field>
      <Field id="phone" label={t('phone')}>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          dir="ltr"
          maxLength={30}
          className={inputClass()}
        />
      </Field>
      <Field id="city" label={t('city')}>
        <input id="city" name="city" maxLength={60} className={inputClass()} />
      </Field>
      <Field id="adminNote" label={t('note')}>
        <input
          id="adminNote"
          name="adminNote"
          dir="auto"
          maxLength={1000}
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
