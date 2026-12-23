import { headers } from 'next/headers';
import { connection } from 'next/server';
import { getTranslations } from 'next-intl/server';
import { BellIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { careList } from '@/lib/admin/care';
import { auth } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { todayIn } from '@/lib/rabbits';

// The reminders bell: how many care jobs are late or due today, and the list
// itself on tap. Reminders live only here (decision 0005).
export async function ReminderBell() {
  await connection();
  // Read the request first: it waits for a visitor, so the build never
  // sets up sign-in (it has no secrets).
  const requestHeaders = await headers();
  const current = await auth().api.getSession({ headers: requestHeaders });
  if (!current) return null;

  const t = await getTranslations('Admin');
  const due = (await careList(todayIn(site.timeZone))).filter(
    (task) => task.status === 'overdue' || task.status === 'today',
  );

  return (
    <details className="group relative">
      <summary
        aria-label={`${t('bell.label')}: ${t('bell.count', { count: due.length })}`}
        className="relative grid size-11 place-items-center rounded-full bg-chip [&::-webkit-details-marker]:hidden"
      >
        <BellIcon
          className={cn(
            'size-6',
            due.length > 0 && 'motion-safe:animate-heartbeat',
          )}
        />
        {due.length > 0 && (
          <span className="absolute -end-1 -top-1 grid min-w-6 place-items-center rounded-full bg-error px-1.5 text-tiny font-bold text-white ring-2 ring-card">
            {due.length}
          </span>
        )}
      </summary>
      <div className="absolute end-0 top-13 z-(--z-popover) w-popover rounded-xl bg-card p-4 shadow-pop motion-safe:animate-pop">
        <p className="mb-3 font-display text-h3">
          {t('bell.count', { count: due.length })}
        </p>
        {due.length === 0 ? (
          <p className="text-small text-muted">{t('bell.empty')}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {due.slice(0, 6).map((task) => (
              <li
                key={task.id}
                className={cn(
                  'rounded-lg p-3 text-small',
                  task.status === 'overdue'
                    ? 'bg-error-soft'
                    : 'bg-warning-soft',
                )}
              >
                <p className="font-bold">{task.title}</p>
                <p className="text-muted">
                  {task.rabbitName ?? t('care.room')} ·{' '}
                  <span
                    className={
                      task.status === 'overdue'
                        ? 'font-bold text-error'
                        : 'font-bold text-warning'
                    }
                  >
                    {task.status === 'overdue'
                      ? t('care.late', { days: -task.daysLeft })
                      : t('care.dueToday')}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link
          href="/admin/care"
          className="mt-3 inline-block text-small font-bold text-brand underline underline-offset-4"
        >
          {t('bell.open')}
        </Link>
      </div>
    </details>
  );
}
