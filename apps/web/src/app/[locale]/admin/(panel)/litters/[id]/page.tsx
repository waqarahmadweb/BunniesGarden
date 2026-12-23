import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { LitterForm } from '@/components/admin/litter-form';
import { PhotoManager } from '@/components/admin/photo-manager';
import { ArrowIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { litterById } from '@/lib/admin/litters';
import { parentChoices } from '@/lib/admin/rabbits';
import { requireAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';
import { deleteLitter } from '../actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.litters');
  return { title: t('edit') };
}

export default async function EditLitterPage({
  params,
}: PageProps<'/[locale]/admin/litters/[id]'>) {
  await requireAdmin();
  const litter = await litterById((await params).id);
  if (!litter) notFound();
  const t = await getTranslations('Admin.litters');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        href="/admin/litters"
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <h1 className="font-display text-h1">
        {t('editTitle', { breed: litter.breed })}
      </h1>
      <Link
        href={`/admin/litters/${litter.id}/list`}
        className="inline-flex items-center gap-2 self-start rounded-full bg-meadow px-5 py-2.5 text-body font-bold text-brand"
      >
        {t('listBabies')}
        <ArrowIcon className="size-4" />
      </Link>
      <LitterForm
        litter={litter}
        parents={await parentChoices()}
        today={todayIn(site.timeZone)}
      />
      <PhotoManager owner="litter" id={litter.id} initial={litter.photos} />
      <ConfirmDelete
        id={litter.id}
        action={deleteLitter}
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
