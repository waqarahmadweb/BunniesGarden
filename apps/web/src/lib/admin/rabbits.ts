import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { rabbits } from '@/db/schema';

export async function allRabbits() {
  return db().select().from(rabbits).orderBy(asc(rabbits.name));
}

export async function rabbitById(id: string) {
  // Ids are uuids: anything else can't match, so skip the query.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [found] = await db().select().from(rabbits).where(eq(rabbits.id, id));
  return found ?? null;
}

export type AdminRabbit = typeof rabbits.$inferSelect;
