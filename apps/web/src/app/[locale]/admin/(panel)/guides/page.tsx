import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { allGuides } from '@/lib/admin/guides';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.guides');
  return { title: t('title') };
}

export default async function AdminGuidesPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.guides');
  const tCare = await getTranslations('Home.care');
  const list = await allGuides();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/guides/new"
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
        <ul className="flex flex-col gap-3">
          {list.map((guide) => (
            <li key={guide.id}>
              <Link
                href={`/admin/guides/${guide.id}`}
                className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-h3">
                    {guide.titleEn}
                  </span>
                  <span className="block text-small text-muted">
                    {tCare('minutes', { minutes: guide.minutes })} ·{' '}
                    {t('parts', { count: guide.sections.length })}
                    {guide.hasVideo &&
                      ` · ${guide.videoId ? t('withVideo') : t('videoPlanned')}`}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-tiny font-bold',
                    guide.published
                      ? 'bg-brand text-white'
                      : 'bg-chip text-muted',
                  )}
                >
                  {guide.published ? t('published') : t('draft')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
