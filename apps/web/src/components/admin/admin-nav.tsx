'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import {
  BellIcon,
  BookIcon,
  CalendarIcon,
  ChartIcon,
  CheckIcon,
  HeartIcon,
  HomeIcon,
  MoreIcon,
  OrderIcon,
  RabbitIcon,
  SettingsIcon,
  StarIcon,
  UserIcon,
  WalletIcon,
} from '@/components/ui/icons';
import { InstallButton } from '@/components/install-button';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

// Admin sections, the everyday ones first. `tab` ones have their own place in
// the phone's bottom bar; the rest open from "More".
const sections = [
  { href: '/admin/overview', key: 'overview', icon: HomeIcon, tab: true },
  { href: '/admin/rabbits', key: 'rabbits', icon: RabbitIcon, tab: true },
  { href: '/admin/pairs', key: 'pairs', icon: HeartIcon, tab: true },
  { href: '/admin/orders', key: 'orders', icon: OrderIcon, tab: false },
  { href: '/admin/care', key: 'care', icon: CheckIcon, tab: true },
  { href: '/admin/costs', key: 'costs', icon: WalletIcon, tab: false },
  { href: '/admin/visits', key: 'visits', icon: ChartIcon, tab: false },
  { href: '/admin/litters', key: 'litters', icon: CalendarIcon, tab: false },
  { href: '/admin/waiting', key: 'waiting', icon: BellIcon, tab: false },
  { href: '/admin/reviews', key: 'reviews', icon: StarIcon, tab: false },
  { href: '/admin/guides', key: 'guides', icon: BookIcon, tab: false },
  { href: '/admin/settings', key: 'settings', icon: SettingsIcon, tab: false },
  { href: '/admin/account', key: 'account', icon: UserIcon, tab: false },
] as const;

// A column at the side on big screens, and a bar with big tabs at the bottom
// on phones. `newOrders`: orders waiting for an answer, counted on "Orders"
// and, on phones, on "More".
// `signOut` is the sign-out button, which on phones sits in "More".
export function AdminNav({
  newOrders = 0,
  signOut,
}: {
  newOrders?: number;
  signOut?: React.ReactNode;
}) {
  const t = useTranslations('Admin.nav');
  const pathname = usePathname();
  // Open for one address only, so going to another page closes it.
  const [moreAt, setMoreAt] = useState<string | null>(null);
  const more = moreAt === pathname;
  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const count = (className: string) =>
    newOrders > 0 && (
      <span
        className={cn(
          'grid min-w-5 place-items-center rounded-full bg-error px-1.5 text-tiny font-bold text-white',
          className,
        )}
      >
        {newOrders}
      </span>
    );
  const row = (section: (typeof sections)[number]) => (
    <Link
      key={section.key}
      href={section.href}
      onClick={() => setMoreAt(null)}
      aria-current={isCurrent(section.href) ? 'page' : undefined}
      className={cn(
        'flex items-center gap-3 rounded-lg px-4 py-3 text-body font-bold',
        isCurrent(section.href) ? 'bg-meadow text-brand' : 'hover:bg-chip',
      )}
    >
      <section.icon className="size-6 shrink-0" />
      {t(section.key)}
      {section.key === 'orders' && count('ms-auto')}
    </Link>
  );
  const install =
    'flex items-center gap-3 rounded-lg bg-accent-soft px-4 py-3 text-start text-body font-bold';
  const tab = (active: boolean) =>
    cn(
      'relative flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-tiny font-bold',
      active ? 'text-brand' : 'text-muted',
    );
  const tabIcon = (active: boolean) =>
    cn('grid h-8 w-14 place-items-center rounded-full', active && 'bg-meadow');
  const inMore = sections.some(
    (section) => !section.tab && isCurrent(section.href),
  );

  return (
    <>
      <nav
        aria-label={t('label')}
        className="hidden border-e border-border bg-card px-3 py-6 lg:block lg:w-60 lg:shrink-0"
      >
        {/* Stays in view on long pages, under the header. */}
        <div className="sticky top-24 flex flex-col gap-1">
          {sections.map(row)}
          <InstallButton app="admin" className={install} />
        </div>
      </nav>

      {more && (
        <button
          type="button"
          aria-label={t('close')}
          onClick={() => setMoreAt(null)}
          className="fixed inset-0 z-(--z-header) bg-ink/40 lg:hidden"
        />
      )}
      <nav
        aria-label={t('label')}
        onKeyDown={(event) => event.key === 'Escape' && setMoreAt(null)}
        className="pb-safe fixed inset-x-0 bottom-0 z-(--z-popover) border-t border-border bg-card shadow-pop lg:hidden"
      >
        {more && (
          <div
            id="admin-more"
            className="absolute inset-x-0 bottom-full flex max-h-menu flex-col gap-1 overflow-y-auto rounded-t-xl bg-card p-4"
          >
            {sections.filter((section) => !section.tab).map(row)}
            <InstallButton app="admin" className={install} />
            <div className="mt-1 border-t border-border pt-3">{signOut}</div>
          </div>
        )}
        <div className="flex px-1">
          {sections
            .filter((section) => section.tab)
            .map((section) => {
              const active = !more && isCurrent(section.href);
              return (
                <Link
                  key={section.key}
                  href={section.href}
                  onClick={() => setMoreAt(null)}
                  aria-current={isCurrent(section.href) ? 'page' : undefined}
                  className={tab(active)}
                >
                  <span className={tabIcon(active)}>
                    <section.icon className="size-6" />
                  </span>
                  {t(section.key)}
                </Link>
              );
            })}
          <button
            type="button"
            aria-expanded={more}
            aria-controls="admin-more"
            onClick={() => setMoreAt(more ? null : pathname)}
            className={tab(more || inMore)}
          >
            <span className={tabIcon(more || inMore)}>
              <MoreIcon className="size-6" />
            </span>
            {t('more')}
            {/* Orders open from here, so new ones are counted here too. */}
            {count('absolute start-1/2 top-1 ms-2')}
          </button>
        </div>
      </nav>
    </>
  );
}
