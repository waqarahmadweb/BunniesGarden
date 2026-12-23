'use client';

import { useSiteSettings } from '@/components/site-settings';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { ChatIcon, CloseIcon, MenuIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { whatsappLink } from '@/lib/whatsapp';

// Pages in the menu.
const links = [
  { href: '/rabbits', key: 'rabbits' },
  { href: '/pairs', key: 'pairs' },
  { href: '/guides', key: 'guides' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
  { href: '/order', key: 'order' },
] as const;

// Shop header: sticky, see-through with a blur, and a menu sheet on phones.
export function SiteHeader() {
  const t = useTranslations('Header');
  const contact = useSiteSettings();
  const pathname = usePathname();
  // The menu belongs to the page it was opened on, so it closes by itself
  // when the page changes (a menu link or the language switch).
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = (value: boolean) => setOpenOn(value ? pathname : null);

  const isActive = (href: string) =>
    !href.includes('#') &&
    (pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-(--z-header) border-b border-border bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-(--container-page) items-center justify-between gap-4 px-6 py-3">
        <Link
          href="/"
          aria-label={t('home', { brand: site.name })}
          className="group flex items-center gap-2 font-display text-h3 text-brand"
        >
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-meadow text-body transition-transform duration-(--duration-base) group-hover:-rotate-12"
          >
            🐰
          </span>
          {site.name}
        </Link>

        <nav
          aria-label={t('nav')}
          className="hidden items-center gap-1 lg:flex"
        >
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              aria-current={isActive(link.href) ? 'page' : undefined}
              className={cn(
                'rounded-full px-4 py-2 text-body font-bold transition-colors duration-(--duration-fast)',
                isActive(link.href)
                  ? 'bg-meadow text-brand'
                  : 'text-ink hover:bg-chip',
              )}
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <LocaleSwitcher />
          </div>
          <a
            href={whatsappLink(contact.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full bg-whatsapp px-4 py-2 text-small font-bold text-white transition-transform duration-(--duration-fast) hover:-translate-y-0.5 sm:inline-flex"
          >
            <ChatIcon className="size-4" />
            {t('whatsapp')}
          </a>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t('close') : t('menu')}
            className="grid size-11 place-items-center rounded-full bg-chip lg:hidden"
          >
            {open ? (
              <CloseIcon className="size-6" />
            ) : (
              <MenuIcon className="size-6" />
            )}
          </button>
        </div>
      </div>

      {/* Phone menu: big links, easy to tap */}
      {open && (
        <div
          id="site-menu"
          className="border-t border-border bg-card px-6 pt-2 pb-6 shadow-pop motion-safe:animate-pop lg:hidden"
        >
          <nav aria-label={t('nav')} className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.key}
                href={link.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={cn(
                  'border-b border-border py-4 font-display text-h3',
                  isActive(link.href) ? 'text-brand' : 'text-ink',
                )}
              >
                {t(link.key)}
              </Link>
            ))}
          </nav>
          <div className="mt-5 flex items-center justify-between gap-4">
            <LocaleSwitcher />
            <a
              href={whatsappLink(contact.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-body font-bold text-white"
            >
              <ChatIcon className="size-5" />
              {t('whatsapp')}
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
