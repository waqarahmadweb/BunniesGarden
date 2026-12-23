import { useTranslations } from 'next-intl';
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

const pages = [
  { href: '/rabbits', key: 'rabbits' },
  { href: '/pairs', key: 'pairs' },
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
  const links = socials.flatMap((social) => {
    const href = contact.social[social.key];
    return href ? [{ ...social, href }] : [];
  });

  return (
    <footer className="relative mt-8 bg-brand text-white">
      {/* Grass edge from the page into the footer */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute inset-x-0 -top-11 h-12 w-full fill-brand"
      >
        <path d="M0 60V30c120-22 240-22 360 0s240 22 360 0 240-22 360 0 240 22 360 0v30Z" />
      </svg>

      <div className="relative mx-auto grid max-w-(--container-page) gap-10 px-6 pt-12 pb-10 md:grid-cols-3">
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 font-display text-h2">
            <span
              aria-hidden
              className="grid size-10 place-items-center rounded-full bg-card text-h3"
            >
              🐰
            </span>
            {site.name}
          </p>
          <p className="max-w-xs text-body text-white">{t('about')}</p>
        </div>

        <nav aria-label={t('pages')} className="flex flex-col gap-3">
          <h2 className="font-display text-h3">{t('pages')}</h2>
          <ul className="flex flex-col gap-2">
            {pages.map((page) => (
              <li key={page.key}>
                <Link
                  href={page.href}
                  className="text-body text-white underline-offset-4 hover:underline"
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
            href={whatsappLink(contact.whatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start rounded-full bg-card px-5 py-3 text-body font-bold text-whatsapp transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
          >
            <ChatIcon className="size-5" />
            {nav('whatsapp')}
            <bdi dir="ltr">{whatsappDisplay(contact.whatsapp)}</bdi>
          </a>
          {contact.city && (
            <p className="flex items-center gap-2 text-body text-white">
              <PinIcon className="size-5" />
              {contact.city}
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
        <p className="mx-auto max-w-(--container-page) px-6 py-5 text-small text-white">
          {t('rights', { brand: site.name })}
        </p>
      </div>
    </footer>
  );
}
