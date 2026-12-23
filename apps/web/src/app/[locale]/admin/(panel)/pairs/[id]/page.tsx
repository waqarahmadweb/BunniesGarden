import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { PairForm } from '@/components/admin/pair-form';
import { PhotoManager } from '@/components/admin/photo-manager';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { pairById, pairChoices } from '@/lib/admin/pairs';
import { requireAdmin } from '@/lib/auth';
import { deletePair } from '../actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.pairs');
  return { title: t('edit') };
}

export default async function EditPairPage({
  params,
}: PageProps<'/[locale]/admin/pairs/[id]'>) {
  await requireAdmin();
  const pair = await pairById((await params).id);
  if (!pair) notFound();
  const t = await getTranslations('Admin.pairs');
  const choices = await pairChoices([pair.maleId, pair.femaleId]);
  const name = (id: string) =>
    choices.find((rabbit) => rabbit.id === id)?.name ?? '';

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        href="/admin/pairs"
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <h1 className="font-display text-h1">
        {t('editTitle', {
          names: `${name(pair.maleId)} + ${name(pair.femaleId)}`,
        })}
      </h1>
      <PairForm pair={pair} choices={choices} />
      <PhotoManager owner="pair" id={pair.id} initial={pair.photos} />
      <ConfirmDelete
        id={pair.id}
        action={deletePair}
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
