'use server';

import { and, eq, or } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { pairs, rabbits, rabbitStatusEnum } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { saleOrders } from '@/lib/admin/orders';
import { renamePairsOf } from '@/lib/admin/pairs';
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
import { slugFor, slugify, uniqueSlug } from '@/lib/slug';

type RabbitField =
  | 'name'
  | 'breed'
  | 'birthDate'
  | 'price'
  | 'salePrice'
  | 'quantity'
  | 'color'
  | 'stock';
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

  const existing = id ? await rabbitById(id) : null;
  if (id && !existing) return previous;
  const asked = (rabbitStatusEnum.enumValues as readonly string[]).includes(
    text('status'),
  )
    ? (text('status') as Status)
    : 'pet';
  // A rabbit is sold by an order, so every sale is on record. One that left
  // with an order only comes back when that order is undone.
  const inOrder =
    existing?.status === 'sold' && (await saleOrders()).has(existing.id);
  // A sale can change the stock while the form is open. What the owner didn't
  // touch then stays as it is now; what they did touch is asked again.
  const typed = data.has('quantity') ? Number(text('quantity') || 1) : null;
  const touched =
    asked !== text('statusWas') ||
    (typed !== null && typed !== Math.max(1, Number(text('quantityWas'))));
  const changed =
    existing !== null &&
    (existing.status !== text('statusWas') ||
      existing.quantity !== Number(text('quantityWas')));
  const status = inOrder
    ? 'sold'
    : existing && !touched
      ? existing.status
      : asked === 'sold' && existing?.status !== 'sold'
        ? (existing?.status ?? 'pet')
        : asked;
  const priceText = text('price');
  const price = priceText ? Math.round(Number(priceText)) : null;
  const saleText = text('salePrice');
  const salePrice = saleText ? Math.round(Number(saleText)) : null;
  const quantity =
    existing && (inOrder || !touched)
      ? existing.quantity
      : (typed ?? existing?.quantity ?? 1);
  const birthDate = text('birthDate');
  const coat = /^#[0-9a-f]{6}$/i.test(text('coat')) ? text('coat') : '#d9b48f';

  const input = {
    name: text('name', 40),
    breed: text('breed', 60),
    sex: text('sex') === 'female' ? ('female' as const) : ('male' as const),
    birthDate,
    price: price !== null && Number.isFinite(price) && price > 0 ? price : null,
    salePrice,
    quantity,
    status,
    pairOnly: data.get('pairOnly') === 'on',
    colorEn: text('colorEn', 40),
    colorUr: text('colorUr', 40),
    aboutEn: text('aboutEn', 600),
    aboutUr: text('aboutUr', 600),
    coat,
    vaccinated: data.get('vaccinated') === 'on',
    dewormed: data.get('dewormed') === 'on',
    litterTrained: data.get('litterTrained') === 'on',
    ...(await readParents(data, id)),
    ...soldDetails(status, salePrice ?? price, {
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
  // A discount is a real one: lower than the normal price.
  if (
    salePrice !== null &&
    !(salePrice > 0 && input.price !== null && salePrice < input.price)
  )
    errors.salePrice = 'salePrice';
  if (typed !== null && (!Number.isInteger(typed) || typed < 1 || typed > 99))
    errors.quantity = 'quantity';
  if (changed && touched && !inOrder) errors.stock = 'stock';
  if (Object.keys(errors).length > 0) {
    // Shows the stock as it is now.
    if (errors.stock) refresh();
    return { ...previous, errors };
  }

  const taken = new Set(
    (await db().select({ slug: rabbits.slug }).from(rabbits)).map(
      (row) => row.slug,
    ),
  );

  if (existing) {
    const slug = slugFor(input.name, existing.slug, taken);
    const written = await db()
      .update(rabbits)
      .set({
        ...input,
        slug,
        ...(inOrder && {
          soldOn: existing.soldOn,
          soldPrice: existing.soldPrice,
        }),
      })
      // Only while the stock is still what was just read.
      .where(
        and(
          eq(rabbits.id, existing.id),
          eq(rabbits.status, existing.status),
          eq(rabbits.quantity, existing.quantity),
        ),
      )
      .returning({ id: rabbits.id });
    if (written.length === 0) {
      refresh();
      return { ...previous, errors: { stock: 'stock' } };
    }
    if (input.name !== existing.name || slug !== existing.slug)
      await renamePairsOf(existing.id);
    // The shop shows the change at once.
    updateTag(shopTag);
    refresh();
    return { errors: {}, saved: previous.saved + 1 };
  }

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
// can't show the rabbit yet. Selling goes through an order instead.
export async function setRabbitStatus(
  id: string,
  status: Status,
): Promise<'ok' | 'price' | 'color'> {
  await assertAdmin();
  const rabbit = await rabbitById(id);
  if (
    !rabbit ||
    status === 'sold' ||
    !rabbitStatusEnum.enumValues.includes(status) ||
    (rabbit.status === 'sold' && (await saleOrders()).has(rabbit.id))
  )
    return 'ok';
  if (status !== 'pet' && rabbit.price === null) return 'price';
  if (status !== 'pet' && !rabbit.colorEn) return 'color';
  await db()
    .update(rabbits)
    .set({
      status,
      quantity: Math.max(1, rabbit.quantity),
      ...soldDetails(status, rabbit.price, rabbit),
    })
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
