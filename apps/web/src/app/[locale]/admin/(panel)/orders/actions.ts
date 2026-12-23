'use server';

import { and, eq, inArray, ne } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { refresh, updateTag } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { orders, rabbits } from '@/db/schema';
import { orderById, orderRabbitIds } from '@/lib/admin/orders';
import { assertAdmin } from '@/lib/auth';
import { orderNext, type OrderStatus } from '@/lib/order';
import { splitPrice, todayIn } from '@/lib/rabbits';
import { shopTag } from '@/lib/shop';

// Moves an order on, and its rabbits with it: confirmed reserves them, sold
// sells them, and cancelling a confirmed order puts them back on sale.
// Answers "taken" when a rabbit in it is no longer free, so two buyers never
// get the same rabbit.
export async function moveOrder(
  id: string,
  to: OrderStatus,
): Promise<'ok' | 'taken'> {
  await assertAdmin();
  const order = await orderById(id);
  if (!order || !orderNext[order.status].includes(to)) return 'ok';
  if (order.taken && to !== 'cancelled') {
    // Shows the rabbits as they are now.
    refresh();
    return 'taken';
  }

  const ids = order.rabbits.map((rabbit) => rabbit.id);
  const queries: BatchItem<'pg'>[] = [
    db().update(orders).set({ status: to }).where(eq(orders.id, id)),
  ];

  if (ids.length > 0 && to === 'confirmed') {
    queries.push(
      db()
        .update(rabbits)
        .set({ status: 'reserved' })
        .where(and(inArray(rabbits.id, ids), eq(rabbits.status, 'for_sale'))),
    );
  }
  if (to === 'done') {
    // The paid price is kept on each rabbit, for the sales history.
    const prices = order.rabbits.map((rabbit) => rabbit.price ?? 0);
    const paid =
      order.price === null ? prices : splitPrice(order.price, prices);
    order.rabbits.forEach((rabbit, index) => {
      queries.push(
        db()
          .update(rabbits)
          .set({
            status: 'sold',
            soldOn: todayIn(site.timeZone),
            soldPrice: paid[index],
          })
          .where(eq(rabbits.id, rabbit.id)),
      );
    });
  }
  if (ids.length > 0 && to === 'cancelled' && order.status === 'confirmed') {
    // A rabbit another confirmed order still holds stays reserved.
    const others = await db()
      .select()
      .from(orders)
      .where(and(eq(orders.status, 'confirmed'), ne(orders.id, id)));
    const held = new Set(others.flatMap(orderRabbitIds));
    const free = ids.filter((rabbitId) => !held.has(rabbitId));
    if (free.length > 0) {
      queries.push(
        db()
          .update(rabbits)
          .set({ status: 'for_sale' })
          .where(
            and(inArray(rabbits.id, free), eq(rabbits.status, 'reserved')),
          ),
      );
    }
  }

  // All at once, so an order and its rabbits never disagree.
  const [first, ...rest] = queries;
  await db().batch([first, ...rest]);
  updateTag(shopTag);
  refresh();
  return 'ok';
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
