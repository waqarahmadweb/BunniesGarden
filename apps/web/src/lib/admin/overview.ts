import 'server-only';
import { count, eq, gte, sum } from 'drizzle-orm';
import { site } from '@/config/site';
import { db } from '@/db';
import { rabbits } from '@/db/schema';
import { careList } from '@/lib/admin/care';
import { orderPage } from '@/lib/admin/orders';
import { todayIn } from '@/lib/rabbits';

// What needs the owner today, and how the month is going.
export async function overview() {
  const today = todayIn(site.timeZone);
  const [fresh, care, [forSale], [sales]] = await Promise.all([
    orderPage('new', 1),
    careList(today),
    db()
      .select({ total: count() })
      .from(rabbits)
      .where(eq(rabbits.status, 'for_sale')),
    db()
      .select({ total: count(), money: sum(rabbits.soldPrice) })
      .from(rabbits)
      .where(gte(rabbits.soldOn, `${today.slice(0, 8)}01`)),
  ]);
  return {
    today,
    newOrders: fresh.totals.new,
    orders: fresh.list.slice(0, 5),
    care: care.filter(
      (task) => task.status === 'overdue' || task.status === 'today',
    ),
    forSale: forSale.total,
    // The database adds up as text, so big sums stay exact.
    sold: { total: sales.total, money: Number(sales.money ?? 0) },
  };
}
