'use server';

import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { assertAdmin } from '@/lib/auth';
import { settingsTag } from '@/lib/settings';
import { originalTheme, safeTheme } from '@/lib/theme';
import { toWhatsappNumber } from '@/lib/whatsapp';

type Field = 'whatsapp' | 'instagram' | 'facebook' | 'youtube';
export type SettingsState = {
  errors: Partial<Record<Field, 'whatsapp' | 'link'>>;
  saved: number;
};

// Saves the contact details. Links must be full https:// addresses, so a
// typo can't send visitors to a strange page.
export async function saveSettings(
  previous: SettingsState,
  data: FormData,
): Promise<SettingsState> {
  await assertAdmin();
  const text = (key: string) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, 200);
  const long = (key: string) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, 800);
  const whatsapp = toWhatsappNumber(text('whatsapp'));
  const links = {
    instagram: text('instagram'),
    facebook: text('facebook'),
    youtube: text('youtube'),
  };

  const errors: SettingsState['errors'] = {};
  if (!whatsapp) errors.whatsapp = 'whatsapp';
  for (const [key, value] of Object.entries(links) as [Field, string][]) {
    if (value && !/^https:\/\/[^\s]+\.[^\s]+$/.test(value))
      errors[key] = 'link';
  }
  if (!whatsapp || Object.keys(errors).length > 0)
    return { ...previous, errors };

  const values = {
    whatsapp,
    city: text('cityEn').slice(0, 60),
    cityUr: text('cityUr').slice(0, 60),
    ...links,
    deliveryEn: long('deliveryEn'),
    deliveryUr: long('deliveryUr'),
  };
  await db()
    .insert(settings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: settings.id, set: values });

  updateTag(settingsTag);
  refresh();
  return { errors: {}, saved: previous.saved + 1 };
}

// Saves the site colours, made safe to read first. The original colours are
// saved as "none", so a later change to tokens.css still reaches the site.
export async function saveTheme(previous: { saved: number }, data: FormData) {
  await assertAdmin();
  const text = (key: string) => String(data.get(key) ?? '');
  const theme = safeTheme({
    look: text('look'),
    primary: text('primary'),
    secondary: text('secondary'),
  });
  const isOriginal =
    theme.look === originalTheme.look &&
    text('primary') === originalTheme.primary &&
    text('secondary') === originalTheme.secondary;
  const values = { theme: isOriginal ? null : theme };
  await db()
    .insert(settings)
    .values({ id: 1, whatsapp: '', ...values })
    .onConflictDoUpdate({ target: settings.id, set: values });

  updateTag(settingsTag);
  refresh();
  return { saved: previous.saved + 1 };
}
