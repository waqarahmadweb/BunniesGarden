import 'server-only';
import { desc } from 'drizzle-orm';
import { db } from '@/db';
import { costs } from '@/db/schema';

// Every cost, the newest day first.
export async function allCosts() {
  return db()
    .select()
    .from(costs)
    .orderBy(desc(costs.spentOn), desc(costs.createdAt));
}

export type Cost = Awaited<ReturnType<typeof allCosts>>[number];
