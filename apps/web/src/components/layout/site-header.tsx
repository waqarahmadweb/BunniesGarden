'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { InstallButton } from '@/components/install-button';
import { Logo } from '@/components/layout/logo';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { ShareMenu } from '@/components/shop/share-menu';
import { useSiteSettings } from '@/components/site-settings';
import {
  BookIcon,
  CalendarIcon,
  ChatIcon,
  ChevronIcon,
  HeartIcon,
  HomeIcon,
  MoreIcon,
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

// The phone's bottom bar. Every page without a place here opens from "More".
const tabs = [
  { href: '/', key: 'tabHome', Icon: HomeIcon },
  { href: '/rabbits', key: 'rabbits', Icon: RabbitIcon },
  { href: '/pairs', key: 'pairs', Icon: HeartIcon },
  { href: '/guides', key: 'tabGuides', Icon: BookIcon },
] as const;
const isTab = (href: string) => tabs.some((tab) => tab.href === href);
const moreShop = shop.filter(({ href }) => !isTab(href));
const morePages = pages.filter(({ href }) => !isTab(href));

// Shop header: sticky, see-through with a blur. Wide screens show four short
// links, with the shop pages in a panel; phones get a bar with big tabs at the
// bottom. Language, share and WhatsApp are always in sight.
export function SiteHeader() {
  const t = useTranslations('Header');
  const tHome = useTranslations('Home');
  const contact = useSiteSettings();
  const pathname = usePathname();
  // A menu belongs to the page it was opened on, so it closes by itself when
  // the page changes (a menu link or the language switch).
  const [opened, setOpened] = useState<{
    menu: 'shop' | 'more' | 'share';
    on: string;
  } | null>(null);
  const open = opened?.on === pathname ? opened.menu : null;
  const toggle = (menu: 'shop' | 'more' | 'share') =>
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

  const more = open === 'more';
  const inMore = [...moreShop, ...morePages].some(({ href }) => isActive(href));
  const tab = (active: boolean) =>
    cn(
      'flex min-h-16 flex-1 flex-col items-center justify-center gap-0.5 rounded-lg text-tiny font-bold',
      active ? 'text-brand' : 'text-muted',
    );
  const tabIcon = (active: boolean) =>
    cn('grid h-8 w-14 place-items-center rounded-full', active && 'bg-meadow');

  const shopLinks = (links: readonly (typeof shop)[number][]) => (
    <ul className="flex flex-col gap-1">
      {links.map(({ href, key, Icon, tint }) => (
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
      {more && (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={close}
          className="fixed inset-0 z-(--z-backdrop) cursor-default bg-ink/40 lg:hidden"
        />
      )}
      <header className="sticky top-0 z-(--z-header) border-b border-border bg-card/85 backdrop-blur-md">
        <div className="relative mx-auto flex max-w-(--container-page) items-center justify-between gap-2 px-4 py-3 sm:gap-3 sm:px-6">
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
                  {shopLinks(shop)}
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

          <div className="flex items-center gap-1 sm:gap-2">
            <LocaleSwitcher />
            <ShareMenu
              open={open === 'share'}
              onToggle={() => toggle('share')}
              onClose={close}
            />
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
          </div>
        </div>
      </header>

      {/* Outside the header: its blur would pin the bar to it, not to the
          screen. */}
      <nav
        aria-label={t('nav')}
        className="pb-safe fixed inset-x-0 bottom-0 z-(--z-popover) border-t border-border bg-card shadow-pop lg:hidden"
      >
        {more && (
          <div
            id="site-more"
            className="absolute inset-x-0 bottom-full flex max-h-menu flex-col gap-3 overflow-y-auto rounded-t-xl bg-card p-4"
          >
            {shopLinks(moreShop)}
            <ul className="grid grid-cols-2 gap-2 border-t border-border pt-3">
              {morePages.map((page) => (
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
          </div>
        )}
        <div className="flex px-1">
          {tabs.map(({ href, key, Icon }) => {
            const active = !more && isActive(href);
            return (
              <Link
                key={key}
                href={href}
                onClick={close}
                aria-current={isActive(href) ? 'page' : undefined}
                className={tab(active)}
              >
                <span className={tabIcon(active)}>
                  <Icon className="size-6" />
                </span>
                {t(key)}
              </Link>
            );
          })}
          <button
            type="button"
            aria-expanded={more}
            aria-controls="site-more"
            onClick={() => toggle('more')}
            className={tab(more || inMore)}
          >
            <span className={tabIcon(more || inMore)}>
              <MoreIcon className="size-6" />
            </span>
            {t('more')}
          </button>
        </div>
      </nav>
    </div>
  );
}
