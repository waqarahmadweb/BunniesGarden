import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { reviews } from '@/db/schema';

export async function allReviews() {
  return db().select().from(reviews).orderBy(desc(reviews.createdAt));
}

export async function reviewById(id: string) {
  // Ids are uuids: anything else can't match, so skip the query.
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [found] = await db().select().from(reviews).where(eq(reviews.id, id));
  return found ?? null;
}

export type AdminReview = typeof reviews.$inferSelect;
