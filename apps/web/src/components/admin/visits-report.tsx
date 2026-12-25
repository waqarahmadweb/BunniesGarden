import { useFormatter, useLocale, useTranslations } from 'next-intl';
import type { VisitGroup, visits } from '@/lib/admin/visits';

type Report = Extract<Awaited<ReturnType<typeof visits>>, { problem: null }>;

const devices = ['mobile', 'desktop', 'tablet'] as const;

// How many people visit the shop, from where, on what, and what they open.
export function VisitsReport({ report }: { report: Report }) {
  const t = useTranslations('Admin.visits');
  const format = useFormatter();
  const locale = useLocale();
  const top = Math.max(1, ...report.days.map((day) => day.visitors));
  const dayName = (date: string) =>
    format.dateTime(new Date(date), {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    });
  const countries = new Intl.DisplayNames(locale, { type: 'region' });
  const countryName = (code: string) =>
    /^[A-Z]{2}$/.test(code) ? (countries.of(code) ?? code) : code;
  const deviceName = (name: string) => {
    const known = devices.find((device) => device === name.toLowerCase());
    return known ? t(`device.${known}`) : name;
  };

  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-3">
        {(
          [
            [t('day'), report.day],
            [t('week'), report.week],
            [t('month'), report.month],
          ] as const
        ).map(([label, count]) => (
          <div key={label} className="rounded-xl bg-card p-4 shadow-card">
            <dt className="text-small font-bold">{label}</dt>
            <dd className="font-display text-h2">
              {t('visitors', { count: count.visitors })}
            </dd>
            <dd className="text-small text-muted">
              {t('pageviews', { count: count.pageviews })}
            </dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-card">
        <h2 className="font-display text-h3">{t('byDay')}</h2>
        <ul className="flex h-44 items-end gap-0.5 border-b border-border sm:gap-1">
          {report.days.map((day) => (
            <li
              key={day.date}
              title={`${dayName(day.date)}: ${t('visitors', { count: day.visitors })}`}
              className="flex h-full min-w-0 flex-1 items-end rounded-t-sm hover:bg-chip"
            >
              <span className="sr-only">
                {dayName(day.date)}: {t('visitors', { count: day.visitors })}
              </span>
              <span
                aria-hidden
                style={{ height: `${(day.visitors / top) * 100}%` }}
                className="w-full rounded-t-sm bg-brand"
              />
            </li>
          ))}
        </ul>
        <p
          aria-hidden
          className="-mt-2 flex justify-between text-tiny text-muted"
        >
          <span>{dayName(report.days[0].date)}</span>
          <span>{dayName(report.days[report.days.length - 1].date)}</span>
        </p>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-3">
        <Groups
          title={t('countries')}
          groups={report.countries}
          nameOf={countryName}
        />
        <Groups
          title={t('devices')}
          groups={report.devices}
          nameOf={deviceName}
        />
        <Groups
          title={t('systems')}
          groups={report.systems}
          nameOf={(name) => <bdi>{name}</bdi>}
        />
      </div>
      <Groups
        title={t('pages')}
        groups={report.pages}
        nameOf={(path) => <bdi dir="ltr">{path}</bdi>}
      />
    </>
  );
}

// One list, the most visitors first, each with a bar to compare.
function Groups({
  title,
  groups,
  nameOf,
}: {
  title: string;
  groups: VisitGroup[];
  nameOf: (name: string) => React.ReactNode;
}) {
  const t = useTranslations('Admin.visits');
  const format = useFormatter();
  const top = Math.max(1, ...groups.map((group) => group.visitors));

  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-xl bg-card p-5 shadow-card">
      <div>
        <h2 className="font-display text-h3">{title}</h2>
        <p className="text-small text-muted">{t('period')}</p>
      </div>
      {groups.length === 0 ? (
        <p className="text-body text-muted">{t('none')}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {groups.map((group, index) => (
            <li key={group.name || index}>
              <span className="flex justify-between gap-3 text-body">
                <span className="min-w-0 truncate">
                  {group.name ? nameOf(group.name) : t('other')}
                </span>
                <span className="font-bold">
                  {format.number(group.visitors)}
                </span>
              </span>
              <span aria-hidden className="mt-1 block rounded-sm bg-chip">
                <span
                  style={{ width: `${(group.visitors / top) * 100}%` }}
                  className="block h-2 rounded-sm bg-brand"
                />
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
