'use server';

import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { settings } from '@/db/schema';
import { assertAdmin } from '@/lib/auth';
import { settingsTag } from '@/lib/settings';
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

  const values = { whatsapp, city: text('city'), ...links };
  await db()
    .insert(settings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({ target: settings.id, set: values });

  updateTag(settingsTag);
  refresh();
  return { errors: {}, saved: previous.saved + 1 };
}
