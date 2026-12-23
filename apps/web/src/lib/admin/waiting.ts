import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { breedAlerts, rabbits } from '@/db/schema';

// Buyers waiting for a breed, with how many of it are for sale now. Those
// still to be told come first, the longest waiting on top.
export async function waitingList() {
  const [list, forSale] = await Promise.all([
    db().select().from(breedAlerts).orderBy(desc(breedAlerts.createdAt)),
    db()
      .select({ breed: rabbits.breed })
      .from(rabbits)
      .where(eq(rabbits.status, 'for_sale')),
  ]);
  const withCount = list.map((alert) => ({
    ...alert,
    available: forSale.filter(
      (rabbit) => !alert.breed || rabbit.breed === alert.breed,
    ).length,
  }));
  return {
    open: withCount.filter((alert) => !alert.answeredAt).toReversed(),
    answered: withCount.filter((alert) => alert.answeredAt),
  };
}

export type Waiting = Awaited<ReturnType<typeof waitingList>>['open'][number];
