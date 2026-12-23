import 'server-only';
import { count, desc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { orders, rabbits } from '@/db/schema';
import type { OrderStatus } from '@/lib/order';

// The rabbits an order is for: one rabbit, or a pair's boy and girl.
export const orderRabbitIds = (order: {
  rabbitId: string | null;
  boyId: string | null;
  girlId: string | null;
}) =>
  [order.rabbitId, order.boyId, order.girlId].filter(
    (id): id is string => id !== null,
  );

// Whether an open order can't go on: a new one needs its rabbits for sale, a
// confirmed one needs them held for it (another order may have sold them).
function isTaken(
  order: { status: OrderStatus },
  found: { status: (typeof rabbits.$inferSelect)['status'] }[],
) {
  if (order.status === 'new')
    return found.some((rabbit) => rabbit.status !== 'for_sale');
  if (order.status === 'confirmed')
    return found.some((rabbit) => rabbit.status !== 'reserved');
  return false;
}

async function withTaken<
  Order extends Parameters<typeof orderRabbitIds>[0] & { status: OrderStatus },
>(list: Order[]) {
  const ids = [...new Set(list.flatMap(orderRabbitIds))];
  const found =
    ids.length > 0
      ? await db()
          .select({ id: rabbits.id, status: rabbits.status })
          .from(rabbits)
          .where(inArray(rabbits.id, ids))
      : [];
  return list.map((order) => ({
    ...order,
    taken: isTaken(
      order,
      found.filter((rabbit) => orderRabbitIds(order).includes(rabbit.id)),
    ),
  }));
}

export const ordersPerPage = 20;

// One page of orders, newest first, all of them or one status, with how many
// there are of each.
export async function orderPage(status: OrderStatus | null, page: number) {
  const counts = await db()
    .select({ status: orders.status, total: count() })
    .from(orders)
    .groupBy(orders.status);
  const totals = { new: 0, confirmed: 0, done: 0, cancelled: 0 };
  for (const row of counts) totals[row.status] = row.total;
  const all = counts.reduce((sum, row) => sum + row.total, 0);
  const pages = Math.max(
    1,
    Math.ceil((status ? totals[status] : all) / ordersPerPage),
  );
  const current = Math.min(Math.max(1, page), pages);

  const list = await db()
    .select()
    .from(orders)
    .where(status ? eq(orders.status, status) : undefined)
    // The id settles orders from the same moment, so none shows twice.
    .orderBy(desc(orders.createdAt), desc(orders.id))
    .limit(ordersPerPage)
    .offset((current - 1) * ordersPerPage);
  return {
    list: await withTaken(list),
    totals: { all, ...totals },
    page: current,
    pages,
  };
}

// One order with its rabbits as they are now.
export async function orderById(id: string) {
  // Ids are uuids: anything else can't match, so skip the query.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [order] = await db().select().from(orders).where(eq(orders.id, id));
  if (!order) return null;
  const ids = orderRabbitIds(order);
  const found =
    ids.length > 0
      ? await db().select().from(rabbits).where(inArray(rabbits.id, ids))
      : [];
  return {
    ...order,
    rabbits: found,
    taken: isTaken(order, found),
  };
}

export async function newOrderCount() {
  const [{ total }] = await db()
    .select({ total: count() })
    .from(orders)
    .where(eq(orders.status, 'new'));
  return total;
}
