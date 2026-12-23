import 'server-only';
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { guides } from '@/db/schema';

// Every guide, published or not, in the shop's order.
export async function allGuides() {
  return db()
    .select()
    .from(guides)
    .orderBy(asc(guides.position), asc(guides.createdAt));
}

export async function guideById(id: string) {
  // Ids are uuids: anything else can't match, so skip the query.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [found] = await db().select().from(guides).where(eq(guides.id, id));
  return found ?? null;
}

export type AdminGuide = typeof guides.$inferSelect;
