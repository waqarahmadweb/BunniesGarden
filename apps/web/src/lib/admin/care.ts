import 'server-only';
import { asc, desc, eq, inArray, isNull, ne, or } from 'drizzle-orm';
import { db } from '@/db';
import { careLogs, careTasks, rabbits } from '@/db/schema';
import { careDue, statusOrder } from '@/lib/care';

// Every care task with its due status, late ones first, and its last few
// history entries. "today" is the shop's day ("YYYY-MM-DD").
export async function careList(today: string) {
  const tasks = await db()
    .select({
      id: careTasks.id,
      title: careTasks.title,
      scope: careTasks.scope,
      rabbitId: careTasks.rabbitId,
      rabbitName: rabbits.name,
      everyDays: careTasks.everyDays,
      lastDoneOn: careTasks.lastDoneOn,
    })
    .from(careTasks)
    .leftJoin(rabbits, eq(careTasks.rabbitId, rabbits.id))
    // A sold rabbit lives elsewhere: its tasks rest, history and all.
    .where(or(isNull(careTasks.rabbitId), ne(rabbits.status, 'sold')));

  const logs =
    tasks.length > 0
      ? await db()
          .select()
          .from(careLogs)
          .where(
            inArray(
              careLogs.taskId,
              tasks.map((task) => task.id),
            ),
          )
          .orderBy(desc(careLogs.doneOn), desc(careLogs.createdAt))
      : [];

  return tasks
    .map((task) => ({
      ...task,
      ...careDue(task, today),
      logs: logs.filter((log) => log.taskId === task.id),
    }))
    .toSorted(
      (a, b) =>
        statusOrder[a.status] - statusOrder[b.status] ||
        a.daysLeft - b.daysLeft,
    );
}

export type CareItem = Awaited<ReturnType<typeof careList>>[number];

// Rabbits a task can be for: all that still live here, by name.
export async function careRabbits() {
  return db()
    .select({ id: rabbits.id, name: rabbits.name, status: rabbits.status })
    .from(rabbits)
    .where(ne(rabbits.status, 'sold'))
    .orderBy(asc(rabbits.name));
}
