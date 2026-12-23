import { useTranslations } from 'next-intl';
import type { CareFormState } from '@/app/[locale]/admin/(panel)/care/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';

// What a care task is, who it is for and how often: the same fields for a new
// task and for changing one. `prefix` keeps ids apart on one page.
export function CareTaskFields({
  prefix,
  rabbits,
  errors,
  title,
  target,
  everyDays = 7,
}: {
  prefix: string;
  rabbits: { id: string; name: string }[];
  errors: CareFormState['errors'];
  title?: string;
  // "room" or a rabbit's id.
  target: string;
  everyDays?: number;
}) {
  const t = useTranslations('Admin.care');
  const id = (field: string) => `${prefix}${field}`;
  const error = (field: 'title' | 'for' | 'every') => {
    const code = errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  return (
    <>
      <Field id={id('title')} label={t('add.name')} error={error('title')}>
        <input
          id={id('title')}
          name="title"
          maxLength={80}
          defaultValue={title}
          placeholder={t('add.namePlaceholder')}
          aria-describedby={describedBy(id('title'), undefined, error('title'))}
          className={inputClass(error('title'))}
        />
      </Field>
      <Field id={id('for')} label={t('add.for')} error={error('for')}>
        <select
          id={id('for')}
          name="for"
          defaultValue={target}
          aria-describedby={describedBy(id('for'), undefined, error('for'))}
          className={inputClass(error('for'))}
        >
          <option value="room">{t('room')}</option>
          {rabbits.map((rabbit) => (
            <option key={rabbit.id} value={rabbit.id}>
              {rabbit.name}
            </option>
          ))}
        </select>
      </Field>
      <Field id={id('every')} label={t('add.every')} error={error('every')}>
        <input
          id={id('every')}
          name="every"
          type="number"
          inputMode="numeric"
          min={1}
          max={365}
          defaultValue={everyDays}
          aria-describedby={describedBy(id('every'), undefined, error('every'))}
          className={inputClass(error('every'))}
        />
      </Field>
    </>
  );
}
