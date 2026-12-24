import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { GuideForm } from '@/components/admin/guide-form';
import { PhotoManager } from '@/components/admin/photo-manager';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { guideById } from '@/lib/admin/guides';
import { requireAdmin } from '@/lib/auth';
import { deleteGuide } from '../actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.guides');
  return { title: t('edit') };
}

export default async function EditGuidePage({
  params,
}: PageProps<'/[locale]/admin/guides/[id]'>) {
  await requireAdmin();
  const guide = await guideById((await params).id);
  if (!guide) notFound();
  const t = await getTranslations('Admin.guides');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/guides"
          className="inline-flex items-center gap-2 text-small font-bold text-brand"
        >
          <ArrowIcon className="size-4 rotate-180" />
          {t('back')}
        </Link>
        {guide.published && (
          <Link
            href={`/guides/${guide.slug}`}
            target="_blank"
            className="text-small font-bold text-brand underline underline-offset-4"
          >
            {t('view')}
          </Link>
        )}
      </div>
      <h1 className="font-display text-h1">
        {t('editTitle', { title: guide.titleEn })}
      </h1>
      <GuideForm guide={guide} />
      <PhotoManager owner="guide" id={guide.id} initial={guide.photos} />
      <ConfirmDelete
        id={guide.id}
        action={deleteGuide}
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
