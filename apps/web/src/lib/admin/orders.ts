import 'server-only';
import { count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { orders, rabbits } from '@/db/schema';

// The rabbits an order is for: one rabbit, or a pair's boy and girl.
export const orderRabbitIds = (order: {
  rabbitId: string | null;
  boyId: string | null;
  girlId: string | null;
}) =>
  [order.rabbitId, order.boyId, order.girlId].filter(
    (id): id is string => id !== null,
  );

// Every order, newest first, with whether its rabbits can still be had.
export async function allOrders() {
  const rows = await db().select().from(orders).orderBy(desc(orders.createdAt));
  const ids = [...new Set(rows.flatMap(orderRabbitIds))];
  const statuses = new Map(
    ids.length > 0
      ? (
          await db()
            .select({ id: rabbits.id, status: rabbits.status })
            .from(rabbits)
            .where(inArray(rabbits.id, ids))
        ).map((rabbit) => [rabbit.id, rabbit.status])
      : [],
  );
  return rows.map((order) => ({
    ...order,
    // A new order for a rabbit already reserved or sold (or removed).
    taken:
      order.status === 'new' &&
      orderRabbitIds(order).some((id) => statuses.get(id) !== 'for_sale'),
  }));
}

export async function newOrderCount() {
  const [{ total }] = await db()
    .select({ total: count() })
    .from(orders)
    .where(eq(orders.status, 'new'));
  return total;
}

export type AdminOrder = Awaited<ReturnType<typeof allOrders>>[number];
