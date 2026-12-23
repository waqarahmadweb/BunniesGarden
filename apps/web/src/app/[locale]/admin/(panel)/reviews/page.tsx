import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Stars } from '@/components/shop/stars';
import { Link } from '@/i18n/navigation';
import { allReviews } from '@/lib/admin/reviews';
import { requireAdmin } from '@/lib/auth';
import { cn } from '@/lib/cn';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.reviews');
  return { title: t('title') };
}

export default async function AdminReviewsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.reviews');
  const list = await allReviews();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h1">{t('title')}</h1>
          <p className="text-body text-muted">{t('intro')}</p>
        </div>
        <Link
          href="/admin/reviews/new"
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
          {list.map((review) => (
            <li key={review.id}>
              <Link
                href={`/admin/reviews/${review.id}`}
                className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-3">
                    <span className="font-display text-h3">{review.name}</span>
                    <Stars count={review.stars} />
                  </span>
                  <span className="block truncate text-small text-muted">
                    {review.textEn}
                  </span>
                </span>
                <span
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1 text-tiny font-bold',
                    review.published
                      ? 'bg-brand text-white'
                      : 'bg-chip text-muted',
                  )}
                >
                  {review.published ? t('shown') : t('hidden')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
