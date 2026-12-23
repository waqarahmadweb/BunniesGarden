'use client';

import { useTranslations } from 'next-intl';
import { CenteredPage } from '@/components/layout/centered-page';

// Shown when a page throws; the layout and language stay in place.
export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations('Error');

  return (
    <CenteredPage>
      <h1 className="text-h2">{t('title')}</h1>
      <p className="text-body text-muted">{t('description')}</p>
      <button
        type="button"
        onClick={() => retry()}
        className="self-start rounded-full bg-brand px-5 py-2 text-body text-white"
      >
        {t('retry')}
      </button>
    </CenteredPage>
  );
}
