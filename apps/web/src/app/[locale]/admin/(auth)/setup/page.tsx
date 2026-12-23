import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';
import { hasOwner } from '@/lib/auth';
import { SetupForm } from './setup-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.setup');
  return { title: t('title') };
}

// Works only until the owner account exists; after that it sends to sign-in.
export default async function SetupPage() {
  if (await hasOwner()) {
    return redirect({ href: '/admin/login', locale: await getLocale() });
  }
  const t = await getTranslations('Admin.setup');

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      <SetupForm />
    </div>
  );
}
