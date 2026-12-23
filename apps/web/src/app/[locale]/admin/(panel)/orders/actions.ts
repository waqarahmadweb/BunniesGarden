'use server';

import { and, eq, inArray, ne } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { orders, rabbits } from '@/db/schema';
import { orderRabbitIds } from '@/lib/admin/orders';
import { assertAdmin } from '@/lib/auth';
import { orderNext, type OrderStatus } from '@/lib/order';
import { shopTag } from '@/lib/shop';

// Moves an order on, and its rabbits with it: confirmed reserves them, sold
// sells them, and cancelling a confirmed order puts them back on sale.
export async function moveOrder(id: string, to: OrderStatus) {
  await assertAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  const [order] = await db().select().from(orders).where(eq(orders.id, id));
  if (!order || !orderNext[order.status].includes(to)) return;

  const ids = orderRabbitIds(order);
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
  if (ids.length > 0 && to === 'done') {
    queries.push(
      db()
        .update(rabbits)
        .set({ status: 'sold' })
        .where(
          and(
            inArray(rabbits.id, ids),
            inArray(rabbits.status, ['for_sale', 'reserved']),
          ),
        ),
    );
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
}
