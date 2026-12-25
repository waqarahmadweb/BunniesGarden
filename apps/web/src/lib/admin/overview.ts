import 'server-only';
import { eq } from 'drizzle-orm';
import { site } from '@/config/site';
import { db } from '@/db';
import { costs, orders, rabbits } from '@/db/schema';
import { careList } from '@/lib/admin/care';
import { heldRabbits, orderPage } from '@/lib/admin/orders';
import { orderRabbitIds, rabbitsIn } from '@/lib/order';
import { todayIn } from '@/lib/rabbits';

type Sale = { day: string; money: number; count: number; breeds: string[] };

const monthsShown = 6;

// "2026-12" some months back: "2026-10" for 2.
function monthBack(today: string, back: number) {
  const [year, month] = today.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 - back, 1))
    .toISOString()
    .slice(0, 7);
}

// Every sale: the sold orders, and rabbits marked sold by hand from before
// sales were written in as orders.
function allSales(
  done: (typeof orders.$inferSelect)[],
  rows: (typeof rabbits.$inferSelect)[],
): Sale[] {
  const byId = new Map(rows.map((rabbit) => [rabbit.id, rabbit]));
  const inOrder = new Set(done.flatMap(orderRabbitIds));
  return [
    ...done.map((order) => {
      const found = orderRabbitIds(order).flatMap((id) => byId.get(id) ?? []);
      const count = rabbitsIn(order);
      return {
        day:
          order.soldOn ??
          found.find((rabbit) => rabbit.soldOn)?.soldOn ??
          todayIn(site.timeZone, order.updatedAt),
        money: order.price ?? 0,
        count,
        // Several of one rabbit are several of its breed.
        breeds: order.rabbitId
          ? found.flatMap((rabbit) => Array<string>(count).fill(rabbit.breed))
          : found.map((rabbit) => rabbit.breed),
      };
    }),
    ...rows.flatMap((rabbit) =>
      rabbit.status === 'sold' && rabbit.soldOn && !inOrder.has(rabbit.id)
        ? [
            {
              day: rabbit.soldOn,
              money: rabbit.soldPrice ?? 0,
              count: 1,
              breeds: [rabbit.breed],
            },
          ]
        : [],
    ),
  ];
}

const totalOf = (sales: Sale[]) => ({
  count: sales.reduce((sum, sale) => sum + sale.count, 0),
  money: sales.reduce((sum, sale) => sum + sale.money, 0),
});

// What needs the owner today, and how sales are going.
export async function overview() {
  const today = todayIn(site.timeZone);
  const [fresh, care, rows, done, held, spent] = await Promise.all([
    orderPage('new', 1),
    careList(today),
    db().select().from(rabbits),
    db().select().from(orders).where(eq(orders.status, 'done')),
    heldRabbits(),
    db().select({ day: costs.spentOn, amount: costs.amount }).from(costs),
  ]);

  const sales = allSales(done, rows);
  const inMonth = (month: string) =>
    totalOf(sales.filter((sale) => sale.day.startsWith(month)));
  const all = totalOf(sales);
  // Earned and spent on days that start with this: a month, a year or all.
  const balance = (start: string) => ({
    earned: totalOf(sales.filter((sale) => sale.day.startsWith(start))).money,
    spent: spent
      .filter((cost) => cost.day.startsWith(start))
      .reduce((sum, cost) => sum + cost.amount, 0),
  });

  const breeds = new Map<string, number>();
  for (const breed of sales.flatMap((sale) => sale.breeds))
    breeds.set(breed, (breeds.get(breed) ?? 0) + 1);

  return {
    today,
    newOrders: fresh.totals.new,
    orders: fresh.list.slice(0, 5),
    care: care.filter(
      (task) => task.status === 'overdue' || task.status === 'today',
    ),
    forSale: rows
      .filter((rabbit) => rabbit.status === 'for_sale')
      .reduce(
        (sum, rabbit) =>
          sum + Math.max(0, rabbit.quantity - (held.get(rabbit.id) ?? 0)),
        0,
      ),
    profit: {
      thisMonth: balance(monthBack(today, 0)),
      lastMonth: balance(monthBack(today, 1)),
      year: balance(today.slice(0, 4)),
      all: balance(''),
    },
    sales: {
      all,
      average: all.count > 0 ? Math.round(all.money / all.count) : 0,
      year: totalOf(
        sales.filter((sale) => sale.day.startsWith(today.slice(0, 4))),
      ),
      thisMonth: inMonth(monthBack(today, 0)),
      lastMonth: inMonth(monthBack(today, 1)),
      // The oldest first, as a chart reads.
      months: Array.from({ length: monthsShown }, (_, index) => {
        const month = monthBack(today, monthsShown - 1 - index);
        return { month, ...inMonth(month) };
      }),
      breeds: [...breeds]
        .map(([breed, count]) => ({ breed, count }))
        .toSorted((a, b) => b.count - a.count)
        .slice(0, 5),
    },
  };
}

export type Sales = Awaited<ReturnType<typeof overview>>['sales'];
export type Profit = Awaited<ReturnType<typeof overview>>['profit'];
