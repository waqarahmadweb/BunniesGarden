// Care task rules from the root AGENTS.md ("Care to-do list"), as plain
// functions. Dates are "YYYY-MM-DD" days in the shop's time zone.
import { site } from '@/config/site';
import { ageInDays } from './rabbits';

export type CareStatus = 'overdue' | 'today' | 'soon' | 'ok';

// Overdue first, always; then due today, due soon, and fine.
export const statusOrder: Record<CareStatus, number> = {
  overdue: 0,
  today: 1,
  soon: 2,
  ok: 3,
};

export function addDays(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

// Days from today to the due day: below zero is late by that many days.
// A task never done is due today.
export function careDue(
  task: { lastDoneOn: string | null; everyDays: number },
  today: string,
) {
  const dueOn = task.lastDoneOn
    ? addDays(task.lastDoneOn, task.everyDays)
    : today;
  const daysLeft =
    dueOn >= today ? ageInDays(today, dueOn) : -ageInDays(dueOn, today);

  let status: CareStatus = 'ok';
  if (daysLeft < 0) status = 'overdue';
  else if (daysLeft === 0) status = 'today';
  else if (daysLeft <= site.dueSoonDays) status = 'soon';

  return { dueOn, daysLeft, status };
}
