import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { WaitingRow } from '@/components/admin/waiting-row';
import { waitingList } from '@/lib/admin/waiting';
import { requireAdmin } from '@/lib/auth';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.waiting');
  return { title: t('title') };
}

export default async function WaitingPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.waiting');
  const { open, answered } = await waitingList();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      {open.length === 0 ? (
        <p className="rounded-xl bg-card p-6 text-body text-muted shadow-card">
          {t('empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {open.map((alert) => (
            <WaitingRow key={alert.id} alert={alert} />
          ))}
        </ul>
      )}
      {answered.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-h2">{t('answered')}</h2>
          <ul className="flex flex-col gap-3">
            {answered.map((alert) => (
              <WaitingRow key={alert.id} alert={alert} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
