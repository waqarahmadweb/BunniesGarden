'use server';

import { eq, or } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { pairs, rabbits, rabbitStatusEnum } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { newWithPhotos } from '@/lib/admin/photos';
import {
  isPromised,
  rabbitById,
  readParents,
  soldDetails,
} from '@/lib/admin/rabbits';
import { assertAdmin } from '@/lib/auth';
import { destroyPhoto } from '@/lib/cloudinary';
import { todayIn } from '@/lib/rabbits';
import { shopTag } from '@/lib/shop';
import { slugify, uniqueSlug } from '@/lib/slug';

type RabbitField = 'name' | 'breed' | 'birthDate' | 'price' | 'color';
export type RabbitFormState = {
  errors: Partial<Record<RabbitField, RabbitField>>;
  saved: number;
};

type Status = (typeof rabbitStatusEnum.enumValues)[number];

// Adds a rabbit (no id) or saves changes to one (with id).
export async function saveRabbit(
  previous: RabbitFormState,
  data: FormData,
): Promise<RabbitFormState> {
  await assertAdmin();
  const text = (key: string, max = 120) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const id = text('id');
  const value = text('locale');
  const locale: Locale = routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;

  const status = (rabbitStatusEnum.enumValues as readonly string[]).includes(
    text('status'),
  )
    ? (text('status') as Status)
    : 'pet';
  const priceText = text('price');
  const price = priceText ? Math.round(Number(priceText)) : null;
  const birthDate = text('birthDate');
  const coat = /^#[0-9a-f]{6}$/i.test(text('coat')) ? text('coat') : '#d9b48f';

  const input = {
    name: text('name', 40),
    breed: text('breed', 60),
    sex: text('sex') === 'female' ? ('female' as const) : ('male' as const),
    birthDate,
    price: price !== null && Number.isFinite(price) && price > 0 ? price : null,
    status,
    colorEn: text('colorEn', 40),
    colorUr: text('colorUr', 40),
    aboutEn: text('aboutEn', 600),
    aboutUr: text('aboutUr', 600),
    coat,
    vaccinated: data.get('vaccinated') === 'on',
    dewormed: data.get('dewormed') === 'on',
    litterTrained: data.get('litterTrained') === 'on',
    ...(await readParents(data, id)),
    ...soldDetails(status, price, {
      soldOn:
        /^\d{4}-\d{2}-\d{2}$/.test(text('soldOn')) &&
        text('soldOn') <= todayIn(site.timeZone)
          ? text('soldOn')
          : null,
      soldPrice: /^\d{1,9}$/.test(text('soldPrice'))
        ? Number(text('soldPrice'))
        : null,
    }),
  };

  const errors: RabbitFormState['errors'] = {};
  if (!input.name) errors.name = 'name';
  if (!input.breed) errors.breed = 'breed';
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) ||
    birthDate > todayIn(site.timeZone)
  )
    errors.birthDate = 'birthDate';
  // A rabbit shown in the shop needs a price and a colour visitors can read.
  if (status !== 'pet' && input.price === null) errors.price = 'price';
  if (status !== 'pet' && !input.colorEn) errors.color = 'color';
  if (Object.keys(errors).length > 0) return { ...previous, errors };

  if (id) {
    await db().update(rabbits).set(input).where(eq(rabbits.id, id));
    // The shop shows the change at once.
    updateTag(shopTag);
    refresh();
    return { errors: {}, saved: previous.saved + 1 };
  }

  const taken = new Set(
    (await db().select({ slug: rabbits.slug }).from(rabbits)).map(
      (row) => row.slug,
    ),
  );
  await db()
    .insert(rabbits)
    .values({
      ...input,
      ...newWithPhotos('rabbit', data),
      slug: uniqueSlug(slugify(input.name), taken),
    });
  updateTag(shopTag);
  return redirect({ href: '/admin/rabbits', locale });
}

// Changes only the status, from the list. Says what is missing when the shop
// can't show the rabbit yet.
export async function setRabbitStatus(
  id: string,
  status: Status,
): Promise<'ok' | 'price' | 'color'> {
  await assertAdmin();
  const rabbit = await rabbitById(id);
  if (!rabbit || !rabbitStatusEnum.enumValues.includes(status)) return 'ok';
  if (status !== 'pet' && rabbit.price === null) return 'price';
  if (status !== 'pet' && !rabbit.colorEn) return 'color';
  await db()
    .update(rabbits)
    .set({ status, ...soldDetails(status, rabbit.price, rabbit) })
    .where(eq(rabbits.id, rabbit.id));
  updateTag(shopTag);
  refresh();
  return 'ok';
}

// Deletes a rabbit with its photos, care tasks and ready-made pairs. Orders
// keep their text. A rabbit promised to a buyer stays.
export async function deleteRabbit(data: FormData) {
  await assertAdmin();
  const rabbit = await rabbitById(String(data.get('id') ?? ''));
  if (rabbit && !(await isPromised(rabbit.id))) {
    const lost = await db()
      .select({ photos: pairs.photos })
      .from(pairs)
      .where(or(eq(pairs.maleId, rabbit.id), eq(pairs.femaleId, rabbit.id)));
    await db().delete(rabbits).where(eq(rabbits.id, rabbit.id));
    await Promise.all(
      [rabbit, ...lost].flatMap((row) => row.photos).map(destroyPhoto),
    );
    updateTag(shopTag);
  }
  const value = String(data.get('locale'));
  return redirect({
    href: '/admin/rabbits',
    locale: routing.locales.includes(value as Locale)
      ? (value as Locale)
      : routing.defaultLocale,
  });
}
