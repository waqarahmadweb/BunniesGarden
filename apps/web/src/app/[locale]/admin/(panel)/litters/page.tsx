import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { isLop } from '@/config/breeds';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { allLitters } from '@/lib/admin/litters';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.litters');
  return { title: t('title') };
}

export default async function AdminLittersPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.litters');
  const tHome = await getTranslations('Home');
  const format = await getFormatter();
  const list = await allLitters();
  const today = todayIn(site.timeZone);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/litters/new"
          className="rounded-full bg-brand px-6 py-3 text-body font-bold text-white"
        >
          {t('add')}
        </Link>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('empty')}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {list.map((litter) => (
            <li key={litter.id}>
              <Link
                href={`/admin/litters/${litter.id}`}
                className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
              >
                <span className="grid size-16 shrink-0 place-items-center rounded-lg bg-meadow">
                  <RabbitArt
                    coat={litter.coat}
                    lop={isLop(litter.breed)}
                    className="size-12"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-h3">
                    {litter.breed}
                  </span>
                  <span className="block text-small text-muted">
                    {tHome('upcoming.babies', { count: litter.count })} ·{' '}
                    {litter.readyDate <= today
                      ? tHome('upcoming.readyNow')
                      : tHome('upcoming.readyOn', {
                          date: format.dateTime(
                            new Date(litter.readyDate),
                            'long',
                          ),
                        })}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-tiny font-bold',
                    litter.visible
                      ? 'bg-brand text-white'
                      : 'bg-chip text-muted',
                  )}
                >
                  {litter.visible ? t('shown') : t('hidden')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
