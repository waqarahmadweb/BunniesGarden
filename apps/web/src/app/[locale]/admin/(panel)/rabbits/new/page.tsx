import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { NewRabbitForm } from '@/components/admin/rabbit-form';
import { ArrowIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { parentChoices } from '@/lib/admin/rabbits';
import { requireAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.rabbits');
  return { title: t('newTitle') };
}

export default async function NewRabbitPage() {
  await requireAdmin();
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
      <h1 className="font-display text-h1">{t('newTitle')}</h1>
      <NewRabbitForm
        newId={crypto.randomUUID()}
        parents={await parentChoices()}
        today={todayIn(site.timeZone)}
      />
    </div>
  );
}
