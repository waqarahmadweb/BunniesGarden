import 'server-only';
import { asc, count, desc, eq, inArray, ne } from 'drizzle-orm';
import type { BatchItem } from 'drizzle-orm/batch';
import { db } from '@/db';
import { orders, pairs, rabbits } from '@/db/schema';
import { orderRabbitIds, takesOfEach, type OrderStatus } from '@/lib/order';
import { currentPrice, moveStock, splitPrice, stockOf } from '@/lib/rabbits';

type RabbitRow = typeof rabbits.$inferSelect;
type Ordered = Parameters<typeof takesOfEach>[0];

// How many of each rabbit confirmed orders are holding.
export async function heldRabbits() {
  const confirmed = await db()
    .select({
      rabbitId: orders.rabbitId,
      boyId: orders.boyId,
      girlId: orders.girlId,
      quantity: orders.quantity,
    })
    .from(orders)
    .where(eq(orders.status, 'confirmed'));
  const held = new Map<string, number>();
  for (const order of confirmed)
    for (const id of orderRabbitIds(order))
      held.set(id, (held.get(id) ?? 0) + takesOfEach(order));
  return held;
}

// Whether an open order can't go on: a new one needs enough of its rabbits
// free, a confirmed one needs those held for it still here.
function isTaken(
  order: Ordered & { status: OrderStatus },
  found: Pick<RabbitRow, 'id' | 'status' | 'quantity'>[],
  held: Map<string, number>,
) {
  const takes = takesOfEach(order);
  if (order.status === 'new')
    return found.some(
      (rabbit) =>
        rabbit.status !== 'for_sale' ||
        rabbit.quantity - (held.get(rabbit.id) ?? 0) < takes,
    );
  if (order.status === 'confirmed')
    return found.some(
      (rabbit) => rabbit.status === 'pet' || stockOf(rabbit) < takes,
    );
  return false;
}

async function withTaken<Order extends Ordered & { status: OrderStatus }>(
  list: Order[],
) {
  const ids = [...new Set(list.flatMap(orderRabbitIds))];
  if (ids.length === 0)
    return list.map((order) => ({ ...order, taken: false }));
  const [found, held] = await Promise.all([
    db()
      .select({
        id: rabbits.id,
        status: rabbits.status,
        quantity: rabbits.quantity,
      })
      .from(rabbits)
      .where(inArray(rabbits.id, ids)),
    heldRabbits(),
  ]);
  return list.map((order) => ({
    ...order,
    taken: isTaken(
      order,
      found.filter((rabbit) => orderRabbitIds(order).includes(rabbit.id)),
      held,
    ),
  }));
}

// The updates that move an order's rabbits with it (moveStock has the rules).
// `sale` is set when they are sold: the day and the price paid for them all.
export function stockUpdates(
  found: RabbitRow[],
  held: Map<string, number>,
  change: { stock: number; held: number },
  sale?: { soldOn: string; price: number },
): BatchItem<'pg'>[] {
  const each = Math.max(1, -change.stock);
  // The price paid is kept on a rabbit once it is gone, for its own record.
  const paid = sale
    ? splitPrice(
        sale.price,
        found.map((rabbit) => currentPrice(rabbit)),
      )
    : [];
  return found.flatMap((rabbit, index) => {
    const next = moveStock(rabbit, held.get(rabbit.id) ?? 0, change);
    // The shop can't show one without a price and colour: it stays at home.
    if (
      (next.status === 'for_sale' || next.status === 'reserved') &&
      (rabbit.price === null || !rabbit.colorEn)
    )
      next.status = 'pet';
    if (next.status === rabbit.status && next.quantity === rabbit.quantity)
      return [];
    // Sold before, and not given back by this: its record stays as it is.
    if (next.status === 'sold' && rabbit.status === 'sold') return [];
    return [
      db()
        .update(rabbits)
        .set({
          ...next,
          soldOn: next.status === 'sold' ? (sale?.soldOn ?? null) : null,
          soldPrice:
            next.status === 'sold' && sale
              ? Math.round(paid[index] / each)
              : null,
        })
        .where(eq(rabbits.id, rabbit.id)),
    ];
  });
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
    taken: isTaken(order, found, await heldRabbits()),
  };
}

// The order each sold rabbit left with, by the rabbit's id.
export async function saleOrders() {
  const done = await db()
    .select({
      id: orders.id,
      rabbitId: orders.rabbitId,
      boyId: orders.boyId,
      girlId: orders.girlId,
    })
    .from(orders)
    .where(eq(orders.status, 'done'))
    .orderBy(orders.createdAt);
  return new Map(
    done.flatMap((order) =>
      orderRabbitIds(order).map((rabbitId) => [rabbitId, order.id] as const),
    ),
  );
}

// What the owner can write a sale for: every rabbit still here and not held
// for a buyer, and the ready-made pairs, whose price is lower.
export async function saleChoices() {
  const [rows, held, readyPairs] = await Promise.all([
    db()
      .select()
      .from(rabbits)
      .where(ne(rabbits.status, 'sold'))
      .orderBy(asc(rabbits.name)),
    heldRabbits(),
    db()
      .select({
        id: pairs.id,
        maleId: pairs.maleId,
        femaleId: pairs.femaleId,
        price: pairs.price,
      })
      .from(pairs),
  ]);
  return {
    pairs: readyPairs,
    rabbits: rows.flatMap((rabbit) => {
      const free = rabbit.quantity - (held.get(rabbit.id) ?? 0);
      if (free < 1) return [];
      return [
        {
          id: rabbit.id,
          name: rabbit.name,
          breed: rabbit.breed,
          sex: rabbit.sex,
          status: rabbit.status,
          price: currentPrice(rabbit),
          free,
        },
      ];
    }),
  };
}

export type SaleChoices = Awaited<ReturnType<typeof saleChoices>>;

export async function newOrderCount() {
  const [{ total }] = await db()
    .select({ total: count() })
    .from(orders)
    .where(eq(orders.status, 'new'));
  return total;
}
