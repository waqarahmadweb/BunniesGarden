'use client';

import { useTranslations } from 'next-intl';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { ColorPicker } from '@/components/ui/color-picker';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { breeds, isLop } from '@/config/breeds';
import { coats } from '@/config/coats';

export const defaultBreed = breeds[0].name;
export const defaultCoat = coats[2];

// The breed list. A breed saved before that isn't on the list stays pickable.
export function BreedField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (breed: string) => void;
  error?: string | null;
}) {
  const t = useTranslations('Admin.breed');
  const names: string[] = breeds.map((breed) => breed.name);
  if (!names.includes(value)) names.push(value);

  return (
    <Field id="breed" label={t('label')} error={error}>
      <select
        id="breed"
        name="breed"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={describedBy('breed', undefined, error)}
        className={inputClass(error)}
      >
        {names.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </Field>
  );
}

// The coat colour for the drawing, with the drawing itself next to it. Its
// ears follow the breed.
export function CoatField({
  breed,
  value,
  onChange,
}: {
  breed: string;
  value: string;
  onChange: (coat: string) => void;
}) {
  const t = useTranslations('Admin.breed');

  return (
    <div className="flex flex-col gap-2 sm:col-span-2">
      <p className="text-body font-bold">{t('coat')}</p>
      <div className="flex flex-wrap items-center gap-5">
        <span className="grid size-24 shrink-0 place-items-center rounded-lg bg-meadow">
          <RabbitArt coat={value} lop={isLop(breed)} className="size-20" />
        </span>
        <div className="min-w-0 flex-1">
          <ColorPicker
            name="coat"
            label={t('coat')}
            colors={coats}
            value={value}
            onChange={onChange}
          />
        </div>
      </div>
      <p className="text-small text-muted">{t('coatHint')}</p>
    </div>
  );
}
