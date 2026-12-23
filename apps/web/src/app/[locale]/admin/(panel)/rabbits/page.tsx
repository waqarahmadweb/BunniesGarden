import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { allRabbits } from '@/lib/admin/rabbits';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { ageFrom, todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.rabbits');
  return { title: t('title') };
}

const statusTone = {
  pet: 'bg-meadow text-brand',
  for_sale: 'bg-brand text-white',
  reserved: 'bg-warning-soft text-warning',
  sold: 'bg-chip text-muted',
} as const;

export default async function AdminRabbitsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.rabbits');
  const tHome = await getTranslations('Home');
  const format = await getFormatter();
  const list = await allRabbits();
  const today = todayIn(site.timeZone);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/rabbits/new"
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
          {list.map((rabbit) => (
            <li key={rabbit.id}>
              <Link
                href={`/admin/rabbits/${rabbit.id}`}
                className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
              >
                <span
                  className={cn(
                    'grid size-16 shrink-0 place-items-center rounded-lg',
                    sexTint[rabbit.sex],
                  )}
                >
                  <RabbitArt
                    coat={rabbit.coat}
                    lop={rabbit.lop}
                    className="size-12"
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-h3">
                    {sexSymbol[rabbit.sex]} {rabbit.name}
                  </span>
                  <span className="block text-small text-muted">
                    {rabbit.breed} ·{' '}
                    {tHome('rabbit.age', ageFrom(rabbit.birthDate, today))}
                    {rabbit.price !== null &&
                      ` · ${format.number(rabbit.price, 'money')}`}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-tiny font-bold',
                    statusTone[rabbit.status],
                  )}
                >
                  {t(`status.${rabbit.status}`)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
