import 'server-only';
import { eq } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { db } from '@/db';
import { settings, type SiteTheme } from '@/db/schema';

// Admin changes call updateTag(settingsTag), so the site shows them at once.
export const settingsTag = 'settings';

export type SiteSettings = {
  // Null: the colours of tokens.css.
  theme: SiteTheme | null;
  whatsapp: string;
  city: string | null;
  social: {
    instagram: string | null;
    facebook: string | null;
    youtube: string | null;
  };
};

// The shop's contact details and colours, from the one settings row. Empty fields come
// back as null, so the page hides them.
export async function siteSettings(): Promise<SiteSettings> {
  'use cache';
  cacheLife('hours');
  cacheTag(settingsTag);

  const [row] = await db().select().from(settings).where(eq(settings.id, 1));
  const orNull = (value: string | undefined) => (value ? value : null);
  return {
    theme: row?.theme ?? null,
    whatsapp: row?.whatsapp ?? '',
    city: orNull(row?.city),
    social: {
      instagram: orNull(row?.instagram),
      facebook: orNull(row?.facebook),
      youtube: orNull(row?.youtube),
    },
  };
}
