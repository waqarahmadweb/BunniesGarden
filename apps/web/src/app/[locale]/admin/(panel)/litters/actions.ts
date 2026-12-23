'use server';

import { eq } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { litters } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { litterById } from '@/lib/admin/litters';
import { newWithPhotos } from '@/lib/admin/photos';
import { readParents } from '@/lib/admin/rabbits';
import { assertAdmin } from '@/lib/auth';
import { destroyPhoto } from '@/lib/cloudinary';
import { todayIn } from '@/lib/rabbits';
import { shopTag } from '@/lib/shop';

type LitterField = 'breed' | 'birthDate' | 'readyDate' | 'count' | 'sexes';
export type LitterFormState = {
  errors: Partial<Record<LitterField, LitterField>>;
  saved: number;
};

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);
const localeOf = (data: FormData): Locale => {
  const value = String(data.get('locale'));
  return routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
};

// Adds a litter (no id) or saves changes to one (with id).
export async function saveLitter(
  previous: LitterFormState,
  data: FormData,
): Promise<LitterFormState> {
  await assertAdmin();
  const text = (key: string, max = 120) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const id = text('id');
  if (id && !(await litterById(id))) return previous;

  const count = Number(text('count'));
  // Left empty until the boys and girls are known.
  const known = (key: string) => (text(key) ? Number(text(key)) : null);
  const males = known('males');
  const females = known('females');
  const input = {
    breed: text('breed', 60),
    birthDate: text('birthDate'),
    readyDate: text('readyDate'),
    count,
    males,
    females,
    noteEn: text('noteEn', 400),
    noteUr: text('noteUr', 400),
    coat: /^#[0-9a-f]{6}$/i.test(text('coat')) ? text('coat') : '#e9c39b',
    visible: data.get('visible') === 'on',
    ...(await readParents(data)),
  };

  const errors: LitterFormState['errors'] = {};
  if (!input.breed) errors.breed = 'breed';
  // Born already: the shop shows the babies' age from this day.
  if (!isDay(input.birthDate) || input.birthDate > todayIn(site.timeZone))
    errors.birthDate = 'birthDate';
  if (!isDay(input.readyDate) || input.readyDate < input.birthDate)
    errors.readyDate = 'readyDate';
  if (!Number.isInteger(count) || count < 1 || count > 20)
    errors.count = 'count';
  else if (
    [males, females].some(
      (known) => known !== null && (!Number.isInteger(known) || known < 0),
    ) ||
    (males ?? 0) + (females ?? 0) > count
  )
    errors.sexes = 'sexes';
  if (Object.keys(errors).length > 0) return { ...previous, errors };

  if (id) {
    await db().update(litters).set(input).where(eq(litters.id, id));
    updateTag(shopTag);
    refresh();
    return { errors: {}, saved: previous.saved + 1 };
  }

  await db()
    .insert(litters)
    .values({ ...input, ...newWithPhotos('litter', data) });
  updateTag(shopTag);
  return redirect({ href: '/admin/litters', locale: localeOf(data) });
}

// Removes a litter and its photos, once its babies are listed or sold.
export async function deleteLitter(data: FormData) {
  await assertAdmin();
  const litter = await litterById(String(data.get('id') ?? ''));
  if (litter) {
    await db().delete(litters).where(eq(litters.id, litter.id));
    await Promise.all(litter.photos.map(destroyPhoto));
    updateTag(shopTag);
  }
  return redirect({ href: '/admin/litters', locale: localeOf(data) });
}
