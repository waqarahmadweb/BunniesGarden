'use client';

import { useLocale, useTranslations } from 'next-intl';
import { GlobeIcon } from '@/components/ui/icons';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

// A button with a globe to the same page in every other language.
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
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-chip px-3 sm:px-4 text-body font-bold text-ink transition-colors duration-(--duration-fast) hover:bg-meadow"
          >
            {/* Phones have no room for it beside the other buttons. */}
            <GlobeIcon className="hidden size-5 sm:block" />
            {/* Each language's own name ("اردو"), from the browser's Intl data. */}
            {new Intl.DisplayNames([locale], { type: 'language' }).of(locale)}
          </Link>
        ))}
    </nav>
  );
}
