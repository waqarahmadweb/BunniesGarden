'use client';

import { useLocale, useTranslations } from 'next-intl';
import { GlobeIcon } from '@/components/ui/icons';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/cn';

// Links to the same page in every other language. `big`: a button with a
// globe, for the admin.
export function LocaleSwitcher({ big = false }: { big?: boolean }) {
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
            className={cn(
              'text-ink',
              big
                ? 'inline-flex min-h-11 items-center gap-2 rounded-full bg-chip px-4 text-body font-bold'
                : 'text-small underline-offset-4 hover:underline',
            )}
          >
            {big && <GlobeIcon className="size-5" />}
            {/* Each language's own name ("اردو"), from the browser's Intl data. */}
            {new Intl.DisplayNames([locale], { type: 'language' }).of(locale)}
          </Link>
        ))}
    </nav>
  );
}
