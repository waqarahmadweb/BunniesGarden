import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { SaleForm } from '@/components/admin/sale-form';
import { ArrowIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { saleChoices } from '@/lib/admin/orders';
import { requireAdmin } from '@/lib/auth';
import { todayIn } from '@/lib/rabbits';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.sale');
  return { title: t('title') };
}

// Links elsewhere in the admin fill in what was sold: ?rabbit=<id>, or
// ?boy=<id>&girl=<id>.
export default async function NewSalePage({
  searchParams,
}: PageProps<'/[locale]/admin/orders/new'>) {
  await requireAdmin();
  const t = await getTranslations('Admin.sale');
  const query = await searchParams;
  const one = (key: string) => {
    const value = query[key];
    return typeof value === 'string' ? value : '';
  };
  const picked = { rabbit: one('rabbit'), boy: one('boy'), girl: one('girl') };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 self-start text-small font-bold text-brand"
      >
        <ArrowIcon className="size-4 rotate-180" />
        {t('back')}
      </Link>
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      <SaleForm
        key={Object.values(picked).join()}
        choices={await saleChoices()}
        picked={picked}
        today={todayIn(site.timeZone)}
      />
    </div>
  );
}
