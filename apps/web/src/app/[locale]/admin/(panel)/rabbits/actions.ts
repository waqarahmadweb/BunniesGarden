'use server';

import { eq } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { rabbits, rabbitStatusEnum } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { assertAdmin } from '@/lib/auth';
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
    lop: data.get('lop') === 'on',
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
    .values({ ...input, slug: uniqueSlug(slugify(input.name), taken) });
  updateTag(shopTag);
  return redirect({ href: '/admin/rabbits', locale });
}
