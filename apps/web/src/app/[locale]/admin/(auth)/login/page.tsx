import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { hasOwner } from '@/lib/auth';
import { LoginForm } from './login-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Admin.login');
  return { title: t('title') };
}

export default async function LoginPage() {
  const t = await getTranslations('Admin.login');
  const ownerExists = await hasOwner();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-h1">{t('title')}</h1>
        <p className="text-body text-muted">{t('intro')}</p>
      </div>
      <LoginForm />
      {!ownerExists && (
        <Link
          href="/admin/setup"
          className="text-small font-bold text-brand underline underline-offset-4"
        >
          {t('setup')}
        </Link>
      )}
    </div>
  );
}
