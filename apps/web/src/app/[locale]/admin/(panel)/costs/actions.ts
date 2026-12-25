'use server';

import { eq } from 'drizzle-orm';
import { refresh } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { costKindEnum, costs } from '@/db/schema';
import { assertAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';

type CostField = 'amount' | 'spentOn';
export type CostState = {
  errors: Partial<Record<CostField, CostField>>;
  saved: number;
};

// Writes in one cost.
export async function addCost(
  previous: CostState,
  data: FormData,
): Promise<CostState> {
  await assertAdmin();
  const text = (key: string, max = 40) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const kind = costKindEnum.enumValues.find((one) => one === text('kind'));
  // Whole rupees, up to nine digits.
  const amount = /^\d{1,9}$/.test(text('amount')) ? Number(text('amount')) : 0;
  const spentOn = text('spentOn');

  const errors: CostState['errors'] = {};
  if (amount < 1) errors.amount = 'amount';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(spentOn) || spentOn > todayIn(site.timeZone))
    errors.spentOn = 'spentOn';
  if (Object.keys(errors).length > 0) return { ...previous, errors };

  await db()
    .insert(costs)
    .values({
      kind: kind ?? 'other',
      amount,
      spentOn,
      note: text('note', 200),
    });
  refresh();
  return { errors: {}, saved: previous.saved + 1 };
}

export async function deleteCost(data: FormData) {
  await assertAdmin();
  const id = String(data.get('id') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await db().delete(costs).where(eq(costs.id, id));
  refresh();
}
