import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { NewReviewForm } from '@/components/admin/review-form';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { requireAdmin } from '@/lib/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.reviews');
  return { title: t('newTitle') };
}

export default async function NewReviewPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.reviews');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        href="/admin/reviews"
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <h1 className="font-display text-h1">{t('newTitle')}</h1>
      <NewReviewForm newId={crypto.randomUUID()} />
    </div>
  );
}
