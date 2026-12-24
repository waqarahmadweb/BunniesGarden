import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ConfirmDelete } from '@/components/admin/confirm-delete';
import { PhotoManager } from '@/components/admin/photo-manager';
import { RabbitForm } from '@/components/admin/rabbit-form';
import { ArrowIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { saleOrders } from '@/lib/admin/orders';
import { isPromised, parentChoices, rabbitById } from '@/lib/admin/rabbits';
import { requireAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';
import { deleteRabbit } from '../actions';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.rabbits');
  return { title: t('edit') };
}

export default async function EditRabbitPage({
  params,
}: PageProps<'/[locale]/admin/rabbits/[id]'>) {
  await requireAdmin();
  const rabbit = await rabbitById((await params).id);
  if (!rabbit) notFound();
  const t = await getTranslations('Admin.rabbits');

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        href="/admin/rabbits"
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <h1 className="font-display text-h1">
        {t('editTitle', { name: rabbit.name })}
      </h1>
      <RabbitForm
        rabbit={rabbit}
        saleOrder={(await saleOrders()).get(rabbit.id)}
        parents={(await parentChoices()).filter(({ id }) => id !== rabbit.id)}
        today={todayIn(site.timeZone)}
      />
      <PhotoManager owner="rabbit" id={rabbit.id} initial={rabbit.photos} />
      {(await isPromised(rabbit.id)) ? (
        <p className="text-small text-muted">{t('promised')}</p>
      ) : (
        <ConfirmDelete
          id={rabbit.id}
          action={deleteRabbit}
          labels={{
            open: t('delete'),
            text: t('deleteText'),
            sure: t('deleteSure'),
            cancel: t('cancel'),
          }}
        />
      )}
    </div>
  );
}
