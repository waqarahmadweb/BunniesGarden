import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { requireAdmin } from '@/lib/auth';
import { PasswordForm } from './password-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.account');
  return { title: t('title') };
}

export default async function AdminAccountPage() {
  const { user } = await requireAdmin();
  const t = await getTranslations('Admin.account');

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      <dl className="grid gap-1 rounded-xl bg-card p-5 shadow-card sm:p-8">
        <dt className="text-small text-muted">{t('email')}</dt>
        <dd className="text-body font-bold" dir="ltr">
          {user.email}
        </dd>
      </dl>
      <PasswordForm />
    </div>
  );
}
