'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { InstallButton } from '@/components/install-button';
import { Logo } from '@/components/layout/logo';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { useSiteSettings } from '@/components/site-settings';
import {
  CalendarIcon,
  ChatIcon,
  ChevronIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  OrderIcon,
  PlusIcon,
  RabbitIcon,
} from '@/components/ui/icons';
import { useDismiss } from '@/components/ui/use-dismiss';
import { site } from '@/config/site';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { whatsappLink } from '@/lib/whatsapp';

// Everything to buy, together under "Rabbits".
const shop = [
  { href: '/rabbits', key: 'all', Icon: RabbitIcon, tint: 'bg-sky' },
  { href: '/pairs', key: 'pairs', Icon: HeartIcon, tint: 'bg-blush' },
  { href: '/pairs#build', key: 'build', Icon: PlusIcon, tint: 'bg-hay' },
  {
    href: '/coming-soon',
    key: 'comingSoon',
    Icon: CalendarIcon,
    tint: 'bg-meadow',
  },
  { href: '/order', key: 'order', Icon: OrderIcon, tint: 'bg-accent-soft' },
] as const;

const pages = [
  { href: '/guides', key: 'guides' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
] as const;

// Shop header: sticky, see-through with a blur. Wide screens show four short
// links, with the shop pages in a panel; phones get one big menu. Language
// and WhatsApp are always in sight.
export function SiteHeader() {
  const t = useTranslations('Header');
  const tHome = useTranslations('Home');
  const contact = useSiteSettings();
  const pathname = usePathname();
  // A menu belongs to the page it was opened on, so it closes by itself when
  // the page changes (a menu link or the language switch).
  const [opened, setOpened] = useState<{
    menu: 'shop' | 'phone';
    on: string;
  } | null>(null);
  const open = opened?.on === pathname ? opened.menu : null;
  const toggle = (menu: 'shop' | 'phone') =>
    setOpened(open === menu ? null : { menu, on: pathname });
  const close = () => setOpened(null);
  const box = useRef<HTMLDivElement>(null);
  useDismiss(box, open !== null, close);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  const link = (active: boolean) =>
    cn(
      'rounded-full px-4 py-2 text-body font-bold transition-colors duration-(--duration-fast)',
      active ? 'bg-meadow text-brand' : 'text-ink hover:bg-chip',
    );

  const shopLinks = (
    <ul className="flex flex-col gap-1">
      {shop.map(({ href, key, Icon, tint }) => (
        <li key={key}>
          <Link
            href={href}
            onClick={close}
            aria-current={pathname === href ? 'page' : undefined}
            className="flex items-center gap-3 rounded-lg p-2 transition-colors duration-(--duration-fast) hover:bg-chip"
          >
            <span
              className={cn(
                'grid size-11 shrink-0 place-items-center rounded-lg text-brand',
                tint,
              )}
            >
              <Icon className="size-6" />
            </span>
            <span className="min-w-0">
              <span className="block text-body font-bold">
                {t(`shop.${key}.title`)}
              </span>
              <span className="block text-small text-muted">
                {t(`shop.${key}.text`)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div ref={box} className="contents">
      {/* Phones: a tap anywhere outside the menu closes it, without also
          pressing what is behind. */}
      {open === 'phone' && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={close}
          className="fixed inset-0 z-(--z-backdrop) cursor-default bg-ink/40 lg:hidden"
        />
      )}
      <header className="sticky top-0 z-(--z-header) border-b border-border bg-card/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-(--container-page) items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            aria-label={t('home', { brand: site.name })}
            className="group flex items-center gap-2 font-display text-brand"
          >
            <Logo className="size-10 transition-transform duration-(--duration-base) group-hover:-rotate-12" />
            {/* On phones the name takes two short lines, to leave room. */}
            <span className="w-min text-body leading-none font-bold sm:w-auto sm:text-h3 sm:whitespace-nowrap">
              {site.name}
            </span>
          </Link>

          <nav
            aria-label={t('nav')}
            className="hidden items-center gap-1 lg:flex"
          >
            <div className="relative">
              <button
                type="button"
                onClick={() => toggle('shop')}
                aria-expanded={open === 'shop'}
                aria-controls="shop-menu"
                className={cn(
                  link(shop.some(({ href }) => isActive(href))),
                  'inline-flex items-center gap-1.5',
                )}
              >
                {t('rabbits')}
                <ChevronIcon
                  className={cn(
                    'size-4 transition-transform duration-(--duration-base)',
                    open === 'shop' && 'rotate-180',
                  )}
                />
              </button>
              {open === 'shop' && (
                <div
                  id="shop-menu"
                  className="absolute start-0 top-full mt-3 w-popover rounded-xl bg-card p-3 shadow-pop ring-1 ring-border motion-safe:animate-pop"
                >
                  {shopLinks}
                </div>
              )}
            </div>
            {pages.map((page) => (
              <Link
                key={page.key}
                href={page.href}
                aria-current={isActive(page.href) ? 'page' : undefined}
                className={link(isActive(page.href))}
              >
                {t(page.key)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <a
              href={whatsappLink(
                contact.whatsapp,
                tHome('whatsappMessage', { brand: site.name }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('whatsapp')}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full bg-whatsapp text-body font-bold text-white transition-transform duration-(--duration-fast) hover:-translate-y-0.5 sm:px-4"
            >
              <ChatIcon className="size-5" />
              <span className="hidden sm:inline">{t('whatsapp')}</span>
            </a>
            <button
              type="button"
              onClick={() => toggle('phone')}
              aria-expanded={open === 'phone'}
              aria-controls="site-menu"
              aria-label={open === 'phone' ? t('close') : t('menu')}
              className="grid size-11 place-items-center rounded-full bg-chip lg:hidden"
            >
              {open === 'phone' ? (
                <CloseIcon className="size-6" />
              ) : (
                <MenuIcon className="size-6" />
              )}
            </button>
          </div>
        </div>

        {/* Phone menu: big links, easy to tap. Scrolls when it is taller
            than the screen. */}
        {open === 'phone' && (
          <nav
            id="site-menu"
            aria-label={t('nav')}
            className="absolute inset-x-0 top-full flex max-h-menu flex-col gap-3 overflow-y-auto rounded-b-xl bg-card p-4 shadow-pop lg:hidden"
          >
            {shopLinks}
            <ul className="grid grid-cols-3 gap-2 border-t border-border pt-3">
              {pages.map((page) => (
                <li key={page.key}>
                  <Link
                    href={page.href}
                    onClick={close}
                    aria-current={isActive(page.href) ? 'page' : undefined}
                    className={cn(
                      'grid min-h-12 place-items-center rounded-lg px-2 py-2 text-center text-small font-bold',
                      isActive(page.href) ? 'bg-meadow text-brand' : 'bg-chip',
                    )}
                  >
                    {t(page.key)}
                  </Link>
                </li>
              ))}
            </ul>
            <InstallButton
              app="shop"
              className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-meadow text-body font-bold text-brand"
            />
            <button
              type="button"
              onClick={close}
              className="flex min-h-12 items-center justify-center gap-2 rounded-full text-body font-bold ring-1 ring-border"
            >
              <CloseIcon className="size-5" />
              {t('close')}
            </button>
          </nav>
        )}
      </header>
    </div>
  );
}
