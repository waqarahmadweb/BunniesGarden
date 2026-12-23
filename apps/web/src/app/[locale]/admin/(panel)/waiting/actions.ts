'use server';

import { eq } from 'drizzle-orm';
import { refresh } from 'next/cache';
import { db } from '@/db';
import { breedAlerts } from '@/db/schema';
import { assertAdmin } from '@/lib/auth';

const idOf = (data: FormData) => {
  const id = String(data.get('id') ?? '');
  return /^[0-9a-f-]{36}$/i.test(id) ? id : null;
};

// Marks a buyer as told.
export async function markTold(data: FormData) {
  await assertAdmin();
  const id = idOf(data);
  if (!id) return;
  await db()
    .update(breedAlerts)
    .set({ answeredAt: new Date() })
    .where(eq(breedAlerts.id, id));
  refresh();
}

// Forgets a buyer and their number.
export async function removeWaiting(data: FormData) {
  await assertAdmin();
  const id = idOf(data);
  if (!id) return;
  await db().delete(breedAlerts).where(eq(breedAlerts.id, id));
  refresh();
}
