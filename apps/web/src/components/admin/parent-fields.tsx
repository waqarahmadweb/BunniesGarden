import { useTranslations } from 'next-intl';
import { Field, inputClass } from '@/components/ui/field';
import type { ParentChoice } from '@/lib/admin/rabbits';

// Mother and father, picked from our own rabbits. Both can stay unknown.
export function ParentFields({
  choices,
  motherId,
  fatherId,
}: {
  choices: ParentChoice[];
  motherId?: string | null;
  fatherId?: string | null;
}) {
  const t = useTranslations('Admin.parents');

  return (
    [
      ['motherId', 'female', motherId],
      ['fatherId', 'male', fatherId],
    ] as const
  ).map(([name, sex, value]) => (
    <Field key={name} id={name} label={t(name)}>
      <select
        id={name}
        name={name}
        defaultValue={value ?? ''}
        className={inputClass()}
      >
        <option value="">{t('unknown')}</option>
        {choices
          .filter((rabbit) => rabbit.sex === sex)
          .map((rabbit) => (
            <option key={rabbit.id} value={rabbit.id}>
              {rabbit.name}
            </option>
          ))}
      </select>
    </Field>
  ));
}
