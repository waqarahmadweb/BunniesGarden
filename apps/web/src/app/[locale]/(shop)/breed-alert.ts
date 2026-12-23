'use server';

import { and, eq, isNull } from 'drizzle-orm';
import { headers } from 'next/headers';
import { breeds } from '@/config/breeds';
import { db } from '@/db';
import { breedAlerts } from '@/db/schema';
import { alertLimit } from '@/lib/limit';
import { normalizePhone } from '@/lib/order';

export type AlertState = {
  status: 'idle' | 'done' | 'failed';
  errors: { name?: true; phone?: true };
};

// Puts a buyer on the waiting list for a breed (or any, when empty).
export async function askForBreed(
  _previous: AlertState,
  data: FormData,
): Promise<AlertState> {
  const text = (key: string) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, 60);
  const name = text('name');
  const phone = normalizePhone(text('phone'));
  const errors: AlertState['errors'] = {};
  if (name.length < 2) errors.name = true;
  if (!phone) errors.phone = true;
  if (!phone || errors.name) return { status: 'idle', errors };

  const breed = breeds.some((item) => item.name === text('breed'))
    ? text('breed')
    : '';
  const key = alertLimit.keyFor(await headers());
  // Robots fill the field people can't see, or send far too many.
  if (data.get('website') || (await alertLimit.isOver(key)))
    return { status: 'failed', errors: {} };
  await alertLimit.count(key);

  // Asking twice for the same is one wish.
  const [waiting] = await db()
    .select({ id: breedAlerts.id })
    .from(breedAlerts)
    .where(
      and(
        eq(breedAlerts.phone, phone),
        eq(breedAlerts.breed, breed),
        isNull(breedAlerts.answeredAt),
      ),
    );
  if (!waiting) await db().insert(breedAlerts).values({ breed, name, phone });
  return { status: 'done', errors: {} };
}
