import { useLocale, useTranslations } from 'next-intl';
import {
  ChatIcon,
  FacebookIcon,
  InstagramIcon,
  PinIcon,
  YoutubeIcon,
} from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { whatsappDisplay, whatsappLink } from '@/lib/whatsapp';
import type { SiteSettings } from '@/lib/settings';
import { InstallButton } from '@/components/install-button';
import { FooterBunny } from '@/components/layout/footer-bunny';
import { Logo } from '@/components/layout/logo';

const pages = [
  { href: '/rabbits', key: 'rabbits' },
  { href: '/pairs', key: 'pairs' },
  { href: '/coming-soon', key: 'comingSoon' },
  { href: '/guides', key: 'guides' },
  { href: '/about', key: 'about' },
  { href: '/contact', key: 'contact' },
  { href: '/order', key: 'order' },
] as const;

// Social pages show only once their link is set in site.ts.
const socials = [
  { key: 'instagram', label: 'Instagram', Icon: InstagramIcon },
  { key: 'facebook', label: 'Facebook', Icon: FacebookIcon },
  { key: 'youtube', label: 'YouTube', Icon: YoutubeIcon },
] as const;

export function SiteFooter({ contact }: { contact: SiteSettings }) {
  const t = useTranslations('Footer');
  const nav = useTranslations('Header');
  const tHome = useTranslations('Home');
  const city = contact.city[useLocale()];
  const links = socials.flatMap((social) => {
    const href = contact.social[social.key];
    return href ? [{ ...social, href }] : [];
  });

  return (
    <footer className="pb-tabs relative mt-24 bg-brand text-white lg:pb-0">
      {/* Grass edge from the page into the footer */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-x-0 -top-11 h-12 w-full fill-brand"
      >
        <path d="M0 60V30c120-22 240-22 360 0s240 22 360 0 240-22 360 0 240 22 360 0v30Z" />
      </svg>
      <FooterBunny />

      <div className="relative mx-auto grid max-w-(--container-page) gap-10 px-6 pt-12 pb-10 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 font-display text-h2">
            <Logo className="size-12" />
            {site.name}
          </p>
          <p className="max-w-xs text-body text-white">{t('about')}</p>
        </div>

        <nav aria-label={t('pages')} className="flex flex-col gap-3">
          <h2 className="font-display text-h3">{t('pages')}</h2>
          <ul className="flex flex-col lg:gap-2">
            {pages.map((page) => (
              <li key={page.key}>
                <Link
                  href={page.href}
                  className="inline-flex min-h-11 items-center text-body text-white underline-offset-4 hover:underline lg:min-h-0"
                >
                  {nav(page.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3">
          <h2 className="font-display text-h3">{t('contact')}</h2>
          <a
            href={whatsappLink(
              contact.whatsapp,
              tHome('whatsappMessage', { brand: site.name }),
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full bg-card px-5 py-3 text-body font-bold text-whatsapp transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
          >
            <ChatIcon className="size-5" />
            {nav('whatsapp')}
            <bdi dir="ltr">{whatsappDisplay(contact.whatsapp)}</bdi>
          </a>
          <InstallButton
            app="shop"
            className="inline-flex items-center gap-2 self-start rounded-full px-5 py-3 text-body font-bold text-white ring-2 ring-white/60 transition-colors duration-(--duration-fast) hover:bg-white/15"
          />
          {city && (
            <p className="flex items-center gap-2 text-body text-white">
              <PinIcon className="size-5" />
              {city}
            </p>
          )}
          {links.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-small text-white">{t('social')}</p>
              <ul className="flex gap-2">
                {links.map(({ key, label, href, Icon }) => (
                  <li key={key}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="grid size-11 place-items-center rounded-full bg-white/15 transition-colors duration-(--duration-fast) hover:bg-white/25"
                    >
                      <Icon className="size-5" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-(--container-page) flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-5 text-small text-white">
          <p>{t('rights', { brand: site.name })}</p>
          <Link
            href="/privacy"
            className="inline-flex min-h-11 items-center underline underline-offset-4 lg:min-h-0"
          >
            {t('privacy')}
          </Link>
        </div>
      </div>
    </footer>
  );
}
