import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { litters } from '@/db/schema';

// Every litter, soonest ready first, shown or hidden.
export async function allLitters() {
  return db().select().from(litters).orderBy(asc(litters.readyDate));
}

export async function litterById(id: string) {
  // Ids are uuids: anything else can't match, so skip the query.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [found] = await db().select().from(litters).where(eq(litters.id, id));
  return found ?? null;
}

export type AdminLitter = typeof litters.$inferSelect;
