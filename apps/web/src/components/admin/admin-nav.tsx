'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

// Admin sections. Those not built yet show as "Soon" and are not links.
const sections = [
  { href: '/admin/care', key: 'care', ready: true },
  { href: '/admin/rabbits', key: 'rabbits', ready: true },
  { href: '/admin/pairs', key: 'pairs', ready: false },
  { href: '/admin/litters', key: 'litters', ready: false },
  { href: '/admin/orders', key: 'orders', ready: true },
  { href: '/admin/settings', key: 'settings', ready: true },
] as const;

// newOrders: orders waiting for an answer, shown as a count on "Orders".
export function AdminNav({ newOrders = 0 }: { newOrders?: number }) {
  const t = useTranslations('Admin.nav');
  const pathname = usePathname();

  return (
    <nav
      aria-label={t('label')}
      className="flex gap-1 overflow-x-auto border-b border-border bg-card px-4 py-2 lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-visible lg:border-e lg:border-b-0 lg:px-3 lg:py-6"
    >
      {sections.map((section) =>
        section.ready ? (
          <Link
            key={section.key}
            href={section.href}
            aria-current={
              pathname.startsWith(section.href) ? 'page' : undefined
            }
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-body font-bold lg:rounded-lg',
              pathname.startsWith(section.href)
                ? 'bg-meadow text-brand'
                : 'hover:bg-chip',
            )}
          >
            {t(section.key)}
            {section.key === 'orders' && newOrders > 0 && (
              <span className="ms-2 inline-grid min-w-6 place-items-center rounded-full bg-accent px-1.5 text-tiny font-bold text-white">
                {newOrders}
              </span>
            )}
          </Link>
        ) : (
          <span
            key={section.key}
            className="flex shrink-0 items-center gap-2 px-4 py-2 text-body text-muted"
          >
            {t(section.key)}
            <span className="rounded-full bg-chip px-2 text-tiny">
              {t('soon')}
            </span>
          </span>
        ),
      )}
    </nav>
  );
}
