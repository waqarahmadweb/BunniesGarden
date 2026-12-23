'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { GlobeIcon, SpinnerIcon } from '@/components/ui/icons';
import { trackTranslation, translateToUrdu } from '@/lib/translate';

// An English field and its Urdu twin. Leaving the English field fills the
// Urdu one by itself, unless the owner wrote their own Urdu there. The button
// translates again on purpose.
export function BilingualField({
  name,
  labelEn,
  labelUr,
  en: startEn = '',
  ur: startUr = '',
  rows,
  maxLength,
  placeholder,
  error,
  onChange,
}: {
  // The form gets `<name>En` and `<name>Ur`.
  name: string;
  labelEn: string;
  labelUr: string;
  en?: string;
  ur?: string;
  // More than one line when set.
  rows?: number;
  maxLength: number;
  // An example, in the English field.
  placeholder?: string;
  error?: string | null;
  // For lists that keep the values themselves (a guide's parts).
  onChange?: (change: { en?: string; ur?: string }) => void;
}) {
  const t = useTranslations('Admin.translate');
  const [en, setEn] = useState(startEn);
  const [ur, setUr] = useState(startUr);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // The English last translated, and the Urdu that came back for it.
  const last = useRef({ en: startEn, ur: '' });

  const changeEn = (value: string) => {
    setEn(value);
    onChange?.({ en: value });
  };
  const changeUr = (value: string) => {
    setUr(value);
    onChange?.({ ur: value });
  };

  const translate = async (text: string) => {
    last.current.en = text;
    setBusy(true);
    setFailed(false);
    try {
      const translated = (await translateToUrdu(text)).slice(0, maxLength);
      last.current.ur = translated;
      // On screen at once: a waiting form reads the fields right after this.
      flushSync(() => changeUr(translated));
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  const onLeaveEnglish = () => {
    const text = en.trim();
    const ownUrdu = ur.trim() !== '' && ur !== last.current.ur;
    const same = text === last.current.en.trim() && ur.trim() !== '';
    if (text && !ownUrdu && !same) void trackTranslation(translate(text));
  };

  const shared = (lang: 'en' | 'ur') => ({
    id: `${name}-${lang}`,
    name: `${name}${lang === 'en' ? 'En' : 'Ur'}`,
    lang,
    dir: lang === 'en' ? ('ltr' as const) : ('rtl' as const),
    maxLength,
    rows,
    value: lang === 'en' ? en : ur,
  });
  const Control = rows ? 'textarea' : 'input';
  const hint = failed ? t('failed') : undefined;

  return (
    <>
      <Field id={`${name}-en`} label={labelEn} error={error}>
        <Control
          {...shared('en')}
          placeholder={placeholder}
          onChange={(
            event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
          ) => changeEn(event.target.value)}
          onBlur={onLeaveEnglish}
          aria-describedby={describedBy(`${name}-en`, undefined, error)}
          className={inputClass(error)}
        />
      </Field>
      <Field
        id={`${name}-ur`}
        label={labelUr}
        hint={hint}
        action={
          <button
            type="button"
            disabled={busy || !en.trim()}
            onClick={() => void trackTranslation(translate(en.trim()))}
            className="inline-flex items-center gap-1.5 rounded-full bg-chip px-3 py-1 text-tiny font-bold disabled:opacity-60"
          >
            {busy ? (
              <SpinnerIcon className="size-4" />
            ) : (
              <GlobeIcon className="size-4" />
            )}
            {busy ? t('working') : t('button')}
          </button>
        }
      >
        <Control
          {...shared('ur')}
          onChange={(
            event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
          ) => changeUr(event.target.value)}
          aria-describedby={describedBy(`${name}-ur`, hint)}
          className={inputClass()}
        />
      </Field>
    </>
  );
}
