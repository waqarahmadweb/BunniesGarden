'use server';

import { and, eq, isNull } from 'drizzle-orm';
import { headers } from 'next/headers';
import { db } from '@/db';
import { orders } from '@/db/schema';
import { siteSettings } from '@/lib/settings';
import { getFormatter, getTranslations } from 'next-intl/server';
import { site } from '@/config/site';
import { routing, type Locale } from '@/i18n/routing';
import { shopData } from '@/lib/shop';
import {
  normalizePhone,
  validateOrder,
  type OrderErrorCode,
  type OrderField,
  type OrderInput,
} from '@/lib/order';
import { orderLimit } from '@/lib/limit';
import { customPairPrice } from '@/lib/rabbits';
import { whatsappLink } from '@/lib/whatsapp';

export type OrderState =
  | { status: 'idle' }
  | { status: 'error'; errors: Partial<Record<OrderField, OrderErrorCode>> }
  | { status: 'done'; name: string; whatsapp: string; saved: boolean };

const text = (data: FormData, key: keyof OrderInput) =>
  String(data.get(key) ?? '').slice(0, 500);

// Checks the order, saves it for the admin, and turns it into a WhatsApp
// message the buyer can send too.
export async function submitOrder(
  _previous: OrderState,
  data: FormData,
): Promise<OrderState> {
  const requested = String(data.get('locale'));
  const locale: Locale = routing.locales.includes(requested as Locale)
    ? (requested as Locale)
    : routing.defaultLocale;

  const input: OrderInput = {
    item: text(data, 'item'),
    boy: text(data, 'boy'),
    girl: text(data, 'girl'),
    name: text(data, 'name'),
    phone: text(data, 'phone'),
    city: text(data, 'city'),
    note: text(data, 'note'),
  };

  const errors = validateOrder(input);
  // Only rabbits still for sale can be ordered.
  const { forSale: rabbits, pairs, upcoming } = await shopData(locale);
  const t = await getTranslations({ locale, namespace: 'OrderPage' });
  const tHome = await getTranslations({ locale, namespace: 'Home' });
  const format = await getFormatter({ locale });
  const money = (value: number) => format.number(value, 'money');

  // The item must be one that exists, never trusted from the form as text.
  let item: string | null = null;
  // The rabbits this order is for, so confirming it can reserve them, and
  // the price the buyer saw.
  const ids: {
    rabbitId?: string;
    pairId?: string;
    boyId?: string;
    girlId?: string;
    litterId?: string;
    price?: number;
    quantity?: number;
  } = {};
  const [kind, key] = input.item.split(':');
  if (kind === 'rabbit') {
    const rabbit = rabbits.find((r) => r.slug === key && !r.pairOnly);
    if (rabbit) {
      item = `${rabbit.name} (${rabbit.breedName}), ${money(rabbit.price)}`;
      ids.rabbitId = rabbit.id;
      ids.price = rabbit.price;
    }
  } else if (kind === 'pair') {
    const pair = pairs.find((p) => p.id === key);
    if (pair) {
      item = `${t('groupPairs')}: ${pair.male.name} ${tHome('ready.and')} ${pair.female.name}, ${money(pair.price)}`;
      Object.assign(ids, {
        pairId: pair.id,
        boyId: pair.maleId,
        girlId: pair.femaleId,
        price: pair.price,
        quantity: 2,
      });
    }
  } else if (kind === 'litter') {
    // A baby has no price yet: the owner agrees on it with the buyer.
    const litter = upcoming.find((l) => l.id === key);
    if (litter) {
      item = `${t('baby')}: ${litter.breedName}, ${tHome('upcoming.readyOn', {
        date: format.dateTime(new Date(litter.readyDate), 'long'),
      })}`;
      ids.litterId = litter.id;
    }
  } else if (input.item === 'custom') {
    const boy = rabbits.find((r) => r.slug === input.boy && r.sex === 'male');
    const girl = rabbits.find(
      (r) => r.slug === input.girl && r.sex === 'female',
    );
    if (boy && girl) {
      item = `${t('custom')}: ${boy.name} ${tHome('ready.and')} ${girl.name}, ${money(customPairPrice(boy, girl))}`;
      Object.assign(ids, {
        boyId: boy.id,
        girlId: girl.id,
        price: customPairPrice(boy, girl),
        quantity: 2,
      });
    } else if (!errors.boy) {
      errors.boy = 'pair';
    }
  } else if (input.item === 'unsure') {
    item = t('notSure');
  }
  if (!item && !errors.item && !errors.boy) errors.item = 'item';

  if (Object.keys(errors).length > 0 || !item) {
    return { status: 'error', errors };
  }

  const contact = await siteSettings();
  const name = input.name.trim();
  const phone = normalizePhone(input.phone) ?? input.phone;

  // A failed save must not lose the order: the WhatsApp button still sends it.
  let saved = true;
  try {
    // Fake orders: a robot fills the field people can't see, or sends far too
    // many. They aren't saved, and get the same answer as a failed save.
    const key = orderLimit.keyFor(await headers());
    if (data.get('website') || (await orderLimit.isOver(key)))
      throw new Error('Looks like spam');
    await orderLimit.count(key);
    const values = {
      ...ids,
      item,
      name,
      phone,
      city: input.city.trim(),
      note: input.note.trim(),
    };
    // The same buyer asking for the same again, before it is answered, is one
    // order: the newest details count.
    const same = (['rabbitId', 'boyId', 'girlId', 'litterId'] as const).map(
      (key) => (ids[key] ? eq(orders[key], ids[key]) : isNull(orders[key])),
    );
    const [sent] = await db()
      .update(orders)
      .set(values)
      .where(
        and(
          eq(orders.phone, phone),
          eq(orders.status, 'new'),
          // "Not sure yet" has nothing else to tell it by.
          input.item === 'unsure' ? eq(orders.item, item) : undefined,
          ...same,
        ),
      )
      .returning({ id: orders.id });
    if (!sent) await db().insert(orders).values(values);
  } catch (error) {
    // The server log is the only place the owner can see why.
    // oxlint-disable-next-line no-console
    console.error('Order not saved', error);
    saved = false;
  }

  const message = t('doneMessage', {
    brand: site.name,
    item,
    name,
    phone,
    city: input.city.trim(),
    note: input.note.trim() || '-',
  });

  return {
    status: 'done',
    name,
    whatsapp: whatsappLink(contact.whatsapp, message),
    saved,
  };
}
