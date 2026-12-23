'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// Links to the same page in every other language.
export function LocaleSwitcher() {
  const t = useTranslations('LocaleSwitcher');
  const current = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t('label')} className="flex items-center gap-3">
      {routing.locales
        .filter((locale) => locale !== current)
        .map((locale) => (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            lang={locale}
            className="text-small text-ink underline-offset-4 hover:underline"
          >
            {/* Each language's own name ("اردو"), from the browser's Intl data. */}
            {new Intl.DisplayNames([locale], { type: 'language' }).of(locale)}
          </Link>
        ))}
    </nav>
  );
}
