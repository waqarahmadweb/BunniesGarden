import { useTranslations } from 'next-intl';
import { CenteredPage } from '@/components/layout/centered-page';
import { Link } from '@/i18n/navigation';

export default function NotFound() {
  const t = useTranslations('NotFound');

  return (
    <CenteredPage>
      <h1 className="text-h2">{t('title')}</h1>
      <p className="text-body text-muted">{t('description')}</p>
      <Link
        href="/"
        className="text-body text-brand underline-offset-4 hover:underline"
      >
        {t('home')}
      </Link>
    </CenteredPage>
  );
}
