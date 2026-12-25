import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { StorageCredits } from '@/components/admin/storage-credits';
import { VisitsReport } from '@/components/admin/visits-report';
import { visits } from '@/lib/admin/visits';
import { requireAdmin } from '@/lib/auth';
import { cloudinaryUsage } from '@/lib/cloudinary';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.visits');
  return { title: t('title') };
}

export default async function VisitsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.visits');
  const [report, usage] = await Promise.all([visits(), cloudinaryUsage()]);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      {report.problem !== null ? (
        <p className="rounded-xl bg-warning-soft p-5 text-body font-bold wrap-anywhere text-warning">
          {t(`problem.${report.problem}`)}
        </p>
      ) : (
        <VisitsReport report={report} />
      )}
      <StorageCredits usage={usage} />
    </div>
  );
}
