'use server';

import { eq, sql } from 'drizzle-orm';
import { refresh } from 'next/cache';
import { site } from '@/config/site';
import { db } from '@/db';
import { careLogs, careTasks, rabbits } from '@/db/schema';
import { assertAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';

type CareError = 'title' | 'every' | 'rabbit' | 'date';
export type CareFormState = {
  ok: boolean;
  // Changes on each success, so the form can clear itself.
  done: number;
  errors: Partial<
    Record<'title' | 'every' | 'for' | 'lastDone' | 'doneOn', CareError>
  >;
};

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export async function addTask(
  previous: CareFormState,
  data: FormData,
): Promise<CareFormState> {
  await assertAdmin();
  const today = todayIn(site.timeZone);
  const title = String(data.get('title') ?? '').trim();
  const target = String(data.get('for') ?? '');
  const everyDays = Number(data.get('every'));
  const lastDone = String(data.get('lastDone') ?? '');

  const errors: CareFormState['errors'] = {};
  if (title.length < 1 || title.length > 80) errors.title = 'title';
  if (!Number.isInteger(everyDays) || everyDays < 1 || everyDays > 365)
    errors.every = 'every';
  if (lastDone && (!isDay(lastDone) || lastDone > today))
    errors.lastDone = 'date';

  let rabbitId: string | null = null;
  if (target !== 'room') {
    const [found] = target
      ? await db()
          .select({ id: rabbits.id })
          .from(rabbits)
          .where(eq(rabbits.id, target))
      : [];
    if (!found) errors.for = 'rabbit';
    else rabbitId = found.id;
  }
  if (Object.keys(errors).length > 0) return { ...previous, ok: false, errors };

  const [task] = await db()
    .insert(careTasks)
    .values({
      title,
      scope: rabbitId ? 'rabbit' : 'room',
      rabbitId,
      everyDays,
      lastDoneOn: lastDone || null,
    })
    .returning({ id: careTasks.id });
  // A known last time starts the history too.
  if (lastDone)
    await db().insert(careLogs).values({ taskId: task.id, doneOn: lastDone });

  refresh();
  return { ok: true, done: previous.done + 1, errors: {} };
}

export async function markDone(
  previous: CareFormState,
  data: FormData,
): Promise<CareFormState> {
  await assertAdmin();
  const today = todayIn(site.timeZone);
  const taskId = String(data.get('taskId') ?? '');
  const doneOn = String(data.get('doneOn') || today);
  const note = String(data.get('note') ?? '')
    .trim()
    .slice(0, 300);

  if (!isDay(doneOn) || doneOn > today) {
    return { ...previous, ok: false, errors: { doneOn: 'date' } };
  }

  // Logged and moved on together. A late entry for an older day never moves
  // the last-done date back.
  await db().batch([
    db().insert(careLogs).values({ taskId, doneOn, note }),
    db()
      .update(careTasks)
      .set({
        lastDoneOn: sql`greatest(coalesce(${careTasks.lastDoneOn}, ${doneOn}::date), ${doneOn}::date)`,
      })
      .where(eq(careTasks.id, taskId)),
  ]);

  refresh();
  return { ok: true, done: previous.done + 1, errors: {} };
}

export async function deleteTask(data: FormData) {
  await assertAdmin();
  const taskId = String(data.get('taskId') ?? '');
  await db().delete(careTasks).where(eq(careTasks.id, taskId));
  refresh();
}
