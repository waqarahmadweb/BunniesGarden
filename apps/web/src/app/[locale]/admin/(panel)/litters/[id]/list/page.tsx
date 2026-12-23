import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { litterById } from '@/lib/admin/litters';
import { requireAdmin } from '@/lib/auth';
import { BabiesForm } from './babies-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.babies');
  return { title: t('title') };
}

// Turns a litter into rabbits: one short row per baby.
export default async function ListBabiesPage({
  params,
}: PageProps<'/[locale]/admin/litters/[id]/list'>) {
  await requireAdmin();
  const litter = await litterById((await params).id);
  if (!litter) notFound();
  const t = await getTranslations('Admin.babies');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        href={`/admin/litters/${litter.id}`}
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      <BabiesForm
        litter={{
          id: litter.id,
          breed: litter.breed,
          count: litter.count,
          males: litter.males,
        }}
      />
    </div>
  );
}
