import type { Metadata } from 'next';
import { getFormatter, getTranslations } from 'next-intl/server';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { sexTint } from '@/components/rabbits/sex';
import { isLop } from '@/config/breeds';
import { Link } from '@/i18n/navigation';
import { allPairs } from '@/lib/admin/pairs';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { customPairPrice } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.pairs');
  return { title: t('title') };
}

export default async function AdminPairsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.pairs');
  const format = await getFormatter();
  const money = (value: number) => format.number(value, 'money');
  const list = await allPairs();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/pairs/new"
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
          {list.map((pair) => {
            // The shop shows a pair only while both are for sale.
            const away = [pair.male, pair.female].filter(
              (rabbit) => rabbit.status !== 'for_sale',
            );
            return (
              <li key={pair.id}>
                <Link
                  href={`/admin/pairs/${pair.id}`}
                  className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
                >
                  <span className="flex shrink-0 -space-x-3 rtl:space-x-reverse">
                    {[pair.male, pair.female].map((rabbit) => (
                      <span
                        key={rabbit.id}
                        className={cn(
                          'grid size-14 place-items-center rounded-full ring-2 ring-card',
                          sexTint[rabbit.sex],
                        )}
                      >
                        <RabbitArt
                          coat={rabbit.coat}
                          lop={isLop(rabbit.breed)}
                          className="size-10"
                        />
                      </span>
                    ))}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-h3">
                      {pair.male.name} + {pair.female.name}
                    </span>
                    <span className="block text-small text-muted">
                      {money(pair.price)} ·{' '}
                      {t('form.separately', {
                        total: money(
                          customPairPrice(
                            { price: pair.male.price ?? 0 },
                            { price: pair.female.price ?? 0 },
                          ),
                        ),
                      })}
                    </span>
                    <span
                      className={cn(
                        'mt-1 inline-block rounded-full px-3 py-0.5 text-tiny font-bold',
                        away.length === 0
                          ? 'bg-brand text-white'
                          : 'bg-chip text-muted',
                      )}
                    >
                      {away.length === 0
                        ? t('inShop')
                        : t('hidden', {
                            names: away.map((rabbit) => rabbit.name).join(', '),
                          })}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
