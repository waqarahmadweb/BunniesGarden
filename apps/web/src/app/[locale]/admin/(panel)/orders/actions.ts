'use server';

import { and, eq, inArray } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import { site } from '@/config/site';
import { db } from '@/db';
import { orders, rabbits } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import {
  heldRabbits,
  orderById,
  saleChoices,
  saleOrders,
  stockUpdates,
} from '@/lib/admin/orders';
import { assertAdmin } from '@/lib/auth';
import {
  normalizePhone,
  orderNext,
  takesOfEach,
  type OrderStatus,
} from '@/lib/order';
import { currentPrice, splitPrice, todayIn } from '@/lib/rabbits';
import { shopTag } from '@/lib/shop';

// Whole rupees, up to nine digits.
const isPrice = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 0 && Number(value) < 1e9;

// Moves an order on, and its rabbits with it: confirmed holds them for the
// buyer, sold takes them out of the shop, and cancelling a confirmed or sold
// order gives them back. Answers "taken" when a rabbit in it is no longer
// free, so two buyers never get the same rabbit.
export async function moveOrder(
  id: string,
  to: OrderStatus,
  // What was paid in the end, when it is marked sold.
  paid?: number,
): Promise<'ok' | 'taken' | 'price' | 'advance'> {
  await assertAdmin();
  if (paid !== undefined && !isPrice(paid)) return 'price';
  const order = await orderById(id);
  if (!order || !orderNext[order.status].includes(to)) return 'ok';
  if (order.taken && to !== 'cancelled') {
    // Shows the rabbits as they are now.
    refresh();
    return 'taken';
  }
  // The advance is part of what was paid, never more.
  if (paid !== undefined && paid < order.advance) return 'advance';

  const takes = takesOfEach(order);
  const wasHeld = order.status === 'confirmed' ? -takes : 0;
  const change = {
    stock: to === 'done' ? -takes : order.status === 'done' ? takes : 0,
    held: to === 'confirmed' ? takes : wasHeld,
  };
  // An order without a price takes its rabbits' own prices.
  const price =
    paid ??
    order.price ??
    (order.rabbits.length > 0
      ? takes *
        order.rabbits.reduce((sum, rabbit) => sum + currentPrice(rabbit), 0)
      : null);
  const soldOn = to === 'done' ? todayIn(site.timeZone) : null;

  // All at once, so an order and its rabbits never disagree.
  await db().batch([
    db()
      .update(orders)
      .set({ status: to, soldOn, ...(to === 'done' && { price }) })
      .where(eq(orders.id, id)),
    ...stockUpdates(
      order.rabbits,
      await heldRabbits(),
      change,
      soldOn ? { soldOn, price: price ?? 0 } : undefined,
    ),
  ]);
  updateTag(shopTag);
  refresh();
  return 'ok';
}

// Changes what an order costs, before or after it is sold.
export async function saveOrderPrice(
  id: string,
  price: number,
): Promise<'ok' | 'price' | 'advance'> {
  await assertAdmin();
  if (!isPrice(price)) return 'price';
  const order = await orderById(id);
  if (!order || order.status === 'cancelled') return 'ok';
  // The advance is part of the price, never more.
  if (price < order.advance) return 'advance';

  // Rabbits that left with this order keep their price on record too.
  const sales = await saleOrders();
  const parts = splitPrice(price, order.rabbits.map(currentPrice));
  await db().batch([
    db().update(orders).set({ price }).where(eq(orders.id, id)),
    ...order.rabbits.flatMap((rabbit, index) =>
      rabbit.status === 'sold' && sales.get(rabbit.id) === id
        ? [
            db()
              .update(rabbits)
              .set({
                soldPrice: Math.round(parts[index] / takesOfEach(order)),
              })
              .where(eq(rabbits.id, rabbit.id)),
          ]
        : [],
    ),
  ]);
  updateTag(shopTag);
  refresh();
  return 'ok';
}

type SaleField = 'rabbit' | 'boy' | 'girl' | 'quantity' | 'price' | 'soldOn';
export type SaleState = {
  errors: Partial<Record<SaleField, SaleField>>;
  saved: number;
};

// Writes in a sale made outside the site, as an order that is already sold,
// and takes its rabbits out of the shop.
export async function addSale(
  previous: SaleState,
  data: FormData,
): Promise<SaleState> {
  await assertAdmin();
  const text = (key: string, max = 120) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const value = text('locale');
  const locale: Locale = routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;

  const choices = await saleChoices();
  const pick = (field: string, sex?: 'male' | 'female') =>
    choices.rabbits.find(
      (rabbit) => rabbit.id === text(field) && (!sex || rabbit.sex === sex),
    );
  const isPair = text('kind') === 'pair';
  const rabbit = isPair ? undefined : pick('rabbit');
  const boy = isPair ? pick('boy', 'male') : undefined;
  const girl = isPair ? pick('girl', 'female') : undefined;
  const many = isPair ? 1 : Number(text('quantity') || 1);
  const price = /^\d{1,9}$/.test(text('price')) ? Number(text('price')) : null;
  const soldOn = text('soldOn');

  const errors: SaleState['errors'] = {};
  if (!isPair && !rabbit) errors.rabbit = 'rabbit';
  if (isPair && !boy) errors.boy = 'boy';
  if (isPair && !girl) errors.girl = 'girl';
  if (rabbit && !(Number.isInteger(many) && many >= 1 && many <= rabbit.free))
    errors.quantity = 'quantity';
  if (price === null) errors.price = 'price';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(soldOn) || soldOn > todayIn(site.timeZone))
    errors.soldOn = 'soldOn';
  if (Object.keys(errors).length > 0 || price === null)
    return { ...previous, errors };

  const t = await getTranslations({ locale, namespace: 'OrderPage' });
  const tHome = await getTranslations({ locale, namespace: 'Home' });
  const ready =
    boy &&
    girl &&
    choices.pairs.find(
      (pair) => pair.maleId === boy.id && pair.femaleId === girl.id,
    );
  const what = rabbit
    ? `${many > 1 ? `${many} × ` : ''}${rabbit.name} (${rabbit.breed})`
    : `${t(ready ? 'groupPairs' : 'pair')}: ${boy?.name} ${tHome('ready.and')} ${girl?.name}`;

  const ids = [rabbit, boy, girl].flatMap((one) => (one ? [one.id] : []));
  const id = crypto.randomUUID();
  await db().batch([
    db()
      .insert(orders)
      .values({
        id,
        // Without the price, which can still change.
        item: what,
        rabbitId: rabbit?.id,
        pairId: ready?.id,
        boyId: boy?.id,
        girlId: girl?.id,
        quantity: isPair ? 2 : many,
        name: text('name', 60),
        phone: normalizePhone(text('phone', 30)) ?? text('phone', 30),
        city: text('city', 60),
        adminNote: text('adminNote', 1000),
        price,
        soldOn,
        manual: true,
        status: 'done',
      }),
    ...stockUpdates(
      await db().select().from(rabbits).where(inArray(rabbits.id, ids)),
      await heldRabbits(),
      { stock: -many, held: 0 },
      { soldOn, price },
    ),
  ]);
  updateTag(shopTag);
  return redirect({ href: `/admin/orders/${id}`, locale });
}

// Saves the owner's own note on an order.
export async function saveOrderNote(
  previous: { saved: number },
  data: FormData,
) {
  await assertAdmin();
  const id = String(data.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return previous;
  await db()
    .update(orders)
    .set({
      adminNote: String(data.get('adminNote') ?? '')
        .trim()
        .slice(0, 1000),
    })
    .where(eq(orders.id, id));
  refresh();
  return { saved: previous.saved + 1 };
}

// Deletes an order for good, with the buyer's details. Only one that holds no
// rabbits and is no sale: a confirmed one is cancelled first.
export async function deleteOrder(data: FormData) {
  await assertAdmin();
  const id = String(data.get('id') ?? '');
  if (/^[0-9a-f-]{36}$/i.test(id))
    await db()
      .delete(orders)
      .where(
        and(eq(orders.id, id), inArray(orders.status, ['new', 'cancelled'])),
      );
  const value = String(data.get('locale'));
  return redirect({
    href: '/admin/orders',
    locale: routing.locales.includes(value as Locale)
      ? (value as Locale)
      : routing.defaultLocale,
  });
}

// Forgets who bought it, and keeps the sale for the totals.
export async function forgetBuyer(data: FormData) {
  await assertAdmin();
  const id = String(data.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await db()
    .update(orders)
    .set({
      name: '',
      phone: '',
      city: '',
      note: '',
      adminNote: '',
      deliveryNote: '',
    })
    .where(and(eq(orders.id, id), eq(orders.status, 'done')));
  refresh();
}

type DeliveryField = 'advance' | 'deliverOn';
export type DeliveryState = {
  errors: Partial<Record<DeliveryField, DeliveryField>>;
  saved: number;
};

// Saves what was paid in advance, and how and when the buyer gets the rabbit.
export async function saveOrderDelivery(
  previous: DeliveryState,
  data: FormData,
): Promise<DeliveryState> {
  await assertAdmin();
  const text = (key: string, max = 40) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const order = await orderById(text('id'));
  if (!order) return previous;
  const advance = Number(text('advance') || 0);
  const way = text('deliveryWay');
  const deliverOn = text('deliverOn');

  const errors: DeliveryState['errors'] = {};
  // An advance is part of the price, never more.
  if (!isPrice(advance) || (order.price !== null && advance > order.price))
    errors.advance = 'advance';
  if (deliverOn && !/^\d{4}-\d{2}-\d{2}$/.test(deliverOn))
    errors.deliverOn = 'deliverOn';
  if (Object.keys(errors).length > 0) return { ...previous, errors };

  await db()
    .update(orders)
    .set({
      advance,
      deliveryWay: way === 'pickup' || way === 'delivery' ? way : null,
      deliverOn: deliverOn || null,
      deliveryNote: text('deliveryNote', 500),
    })
    .where(eq(orders.id, order.id));
  refresh();
  return { errors: {}, saved: previous.saved + 1 };
}
