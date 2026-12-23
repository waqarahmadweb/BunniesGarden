import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { site } from '@/config/site';
import { db } from '@/db';
import { orders, rabbits } from '@/db/schema';
import { orderRabbitIds } from '@/lib/admin/orders';
import { todayIn } from '@/lib/rabbits';

export async function allRabbits() {
  return db().select().from(rabbits).orderBy(asc(rabbits.name));
}

export async function rabbitById(id: string) {
  // Ids are uuids: anything else can't match, so skip the query.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [found] = await db().select().from(rabbits).where(eq(rabbits.id, id));
  return found ?? null;
}

// Rabbits that can be picked as a mother or father.
export async function parentChoices() {
  return db()
    .select({ id: rabbits.id, name: rabbits.name, sex: rabbits.sex })
    .from(rabbits)
    .orderBy(asc(rabbits.name));
}

// The parents a form picked: a female and a male of ours, never the rabbit
// itself. Anything else counts as not known.
export async function readParents(data: FormData, self?: string) {
  const choices = await parentChoices();
  const pick = (field: string, sex: 'male' | 'female') =>
    choices.find(
      (rabbit) =>
        rabbit.id === data.get(field) &&
        rabbit.sex === sex &&
        rabbit.id !== self,
    )?.id ?? null;
  return {
    motherId: pick('motherId', 'female'),
    fatherId: pick('fatherId', 'male'),
  };
}

// The sold day and price that go with a status. They exist only while the
// rabbit is sold; without better knowledge it is today, for its own price.
export function soldDetails(
  status: AdminRabbit['status'],
  price: number | null,
  known: { soldOn?: string | null; soldPrice?: number | null } = {},
) {
  if (status !== 'sold') return { soldOn: null, soldPrice: null };
  return {
    soldOn: known.soldOn || todayIn(site.timeZone),
    soldPrice: known.soldPrice ?? price,
  };
}

// Whether a confirmed order waits for this rabbit: it can't be deleted then.
export async function isPromised(id: string) {
  const confirmed = await db()
    .select()
    .from(orders)
    .where(eq(orders.status, 'confirmed'));
  return confirmed.some((order) => orderRabbitIds(order).includes(id));
}

export type AdminRabbit = typeof rabbits.$inferSelect;
export type ParentChoice = Awaited<ReturnType<typeof parentChoices>>[number];
