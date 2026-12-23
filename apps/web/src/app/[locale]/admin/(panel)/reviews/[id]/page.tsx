import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { PhotoManager } from '@/components/admin/photo-manager';
import { ReviewForm } from '@/components/admin/review-form';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { reviewById } from '@/lib/admin/reviews';
import { requireAdmin } from '@/lib/auth';
import { deleteReview } from '../actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.reviews');
  return { title: t('edit') };
}

export default async function EditReviewPage({
  params,
}: PageProps<'/[locale]/admin/reviews/[id]'>) {
  await requireAdmin();
  const review = await reviewById((await params).id);
  if (!review) notFound();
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
      <h1 className="font-display text-h1">{t('edit')}</h1>
      <ReviewForm review={review} />
      <PhotoManager owner="review" id={review.id} initial={review.photos} />
      <ConfirmDelete
        id={review.id}
        action={deleteReview}
        labels={{
          open: t('delete'),
          text: t('deleteText'),
          sure: t('deleteSure'),
          cancel: t('cancel'),
        }}
      />
    </div>
  );
}
