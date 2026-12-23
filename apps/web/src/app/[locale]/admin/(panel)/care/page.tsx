import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { AddTaskForm } from '@/components/admin/add-task-form';
import { CareTaskRow } from '@/components/admin/care-task-row';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { careList, careRabbits } from '@/lib/admin/care';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.care');
  return { title: t('title') };
}

// The care to-do list: late jobs first, a filter for the room or one rabbit,
// and that rabbit's full care history.
export default async function CarePage({
  searchParams,
}: PageProps<'/[locale]/admin/care'>) {
  await requireAdmin();
  const t = await getTranslations('Admin.care');
  const format = await getFormatter();
  const today = todayIn(site.timeZone);
  const [items, rabbitList] = await Promise.all([
    careList(today),
    careRabbits(),
  ]);

  const showParam = (await searchParams).show;
  const show = typeof showParam === 'string' ? showParam : 'all';
  const shown = items.filter((item) =>
    show === 'all'
      ? true
      : show === 'room'
        ? item.scope === 'room'
        : item.rabbitId === show,
  );
  const shownRabbit = rabbitList.find((rabbit) => rabbit.id === show);
  const counts = {
    overdue: items.filter((item) => item.status === 'overdue').length,
    today: items.filter((item) => item.status === 'today').length,
    soon: items.filter((item) => item.status === 'soon').length,
  };
  const history = shownRabbit
    ? shown
        .flatMap((item) =>
          item.logs.map((log) => ({ ...log, title: item.title })),
        )
        .toSorted((a, b) => b.doneOn.localeCompare(a.doneOn))
    : [];

  const filters = [
    { value: 'all', label: t('all') },
    { value: 'room', label: t('room') },
    ...rabbitList.map((rabbit) => ({ value: rabbit.id, label: rabbit.name })),
  ];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>

      <dl className="grid grid-cols-3 gap-3">
        {(
          [
            ['overdue', 'bg-error-soft text-error'],
            ['today', 'bg-warning-soft text-warning'],
            ['soon', 'bg-accent-soft text-ink'],
          ] as const
        ).map(([key, colours]) => (
          <div key={key} className={cn('rounded-xl p-4', colours)}>
            <dt className="text-small font-bold">{t(key)}</dt>
            <dd className="font-display text-h1">{counts[key]}</dd>
          </div>
        ))}
      </dl>

      <nav
        aria-label={t('show')}
        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
      >
        {filters.map((filter) => (
          <Link
            key={filter.value}
            href={
              filter.value === 'all'
                ? '/admin/care'
                : `/admin/care?show=${filter.value}`
            }
            aria-current={show === filter.value ? 'page' : undefined}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-body font-bold',
              show === filter.value
                ? 'bg-brand text-white'
                : 'bg-card shadow-card',
            )}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {shown.map((item) => (
            <CareTaskRow
              key={item.id}
              task={item}
              rabbits={rabbitList}
              today={today}
            />
          ))}
        </ul>
      )}

      {shownRabbit && (
        <section className="rounded-xl bg-card p-5 shadow-card sm:p-6">
          <h2 className="mb-4 font-display text-h2">
            {t('historyTitle')}: {shownRabbit.name}
          </h2>
          {history.length === 0 ? (
            <p className="text-small text-muted">{t('noHistory')}</p>
          ) : (
            <ol className="flex flex-col divide-y divide-border">
              {history.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap gap-x-4 py-2 text-small"
                >
                  <span className="font-bold">
                    {format.dateTime(new Date(log.doneOn), 'long')}
                  </span>
                  <span>{log.title}</span>
                  {log.note && <span className="text-muted">{log.note}</span>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      <AddTaskForm
        rabbits={rabbitList}
        defaultFor={show === 'all' ? 'room' : show}
        today={today}
      />
    </div>
  );
}
