'use client';

import { useTranslations } from 'next-intl';
import { BilingualField } from '@/components/admin/bilingual-field';
import { useSaveForm } from '@/components/admin/use-save-form';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { SubmitButton } from '@/components/ui/submit-button';
import type { SiteSettings } from '@/lib/settings';
import { saveSettings } from './actions';

export function SettingsForm({ current }: { current: SiteSettings }) {
  const t = useTranslations('Admin.settings');
  const [state, form, pending] = useSaveForm(saveSettings, {
    errors: {},
    saved: 0,
  });
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };
  const links = ['instagram', 'facebook', 'youtube'] as const;

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:p-8"
    >
      <h2 className="font-display text-h2">{t('contact')}</h2>
      <Field
        id="whatsapp"
        label={t('whatsapp')}
        hint={t('whatsappHint')}
        error={error('whatsapp')}
      >
        <input
          id="whatsapp"
          name="whatsapp"
          type="tel"
          inputMode="tel"
          dir="ltr"
          defaultValue={current.whatsapp ? `0${current.whatsapp.slice(2)}` : ''}
          aria-describedby={describedBy(
            'whatsapp',
            t('whatsappHint'),
            error('whatsapp'),
          )}
          className={inputClass(error('whatsapp'))}
        />
      </Field>
      <BilingualField
        name="city"
        labelEn={t('city')}
        labelUr={t('cityUr')}
        en={current.city.en}
        ur={current.city.ur === current.city.en ? '' : current.city.ur}
        maxLength={60}
      />
      <BilingualField
        name="delivery"
        labelEn={t('deliveryEn')}
        labelUr={t('deliveryUr')}
        en={current.delivery.en}
        ur={
          current.delivery.ur === current.delivery.en ? '' : current.delivery.ur
        }
        rows={4}
        maxLength={800}
        placeholder={t('deliveryExample')}
      />
      {links.map((key) => (
        <Field
          key={key}
          id={key}
          label={t(key)}
          hint={t('linkHint')}
          error={error(key)}
        >
          <input
            id={key}
            name={key}
            type="url"
            dir="ltr"
            defaultValue={current.social[key] ?? ''}
            aria-describedby={describedBy(key, t('linkHint'), error(key))}
            className={inputClass(error(key))}
          />
        </Field>
      ))}
      <div className="flex items-center gap-4">
        <SubmitButton
          pending={pending}
          label={t('save')}
          busyLabel={t('saving')}
        />
        {state.saved > 0 && Object.keys(state.errors).length === 0 && (
          <output className="text-body font-bold text-success motion-safe:animate-pop">
            {t('saved')}
          </output>
        )}
      </div>
    </form>
  );
}
