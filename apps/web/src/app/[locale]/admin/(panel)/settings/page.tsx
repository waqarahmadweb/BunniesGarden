import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth';
import { siteSettings } from '@/lib/settings';
import { SettingsForm } from './settings-form';
import { ThemeForm } from './theme-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.settings');
  return { title: t('title') };
}

export default async function AdminSettingsPage() {
  await requireAdmin();
  const t = await getTranslations('Admin.settings');
  const current = await siteSettings();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      <ThemeForm current={current.theme} />
      <SettingsForm current={current} />
    </div>
  );
}
