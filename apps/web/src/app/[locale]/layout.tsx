import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import { env } from '@/config/env';
import { fontVariables } from '@/config/fonts';
import { site } from '@/config/site';
import { localeDirection, routing } from '@/i18n/routing';
import '@/styles/globals.css';
import { SiteSettingsProvider } from '@/components/site-settings';
import { siteSettings } from '@/lib/settings';
import { openGraphBase } from '@/lib/seo';
import { themeTokens } from '@/lib/theme';
import { webAppName } from '@/lib/web-app';

// Every language is built ahead of time.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Metadata');
  const locale = await getLocale();
  return {
    metadataBase: new URL(env.NEXT_PUBLIC_SITE_URL),
    title: {
      default: t('title', { brand: site.name }),
      template: `%s | ${site.name}`,
    },
    description: t('description'),
    openGraph: openGraphBase(locale),
    twitter: { card: 'summary_large_image' },
    // The shop as an app; the admin layout names its own.
    manifest: '/shop.webmanifest',
    appleWebApp: { title: webAppName.shop.short },
  };
}

export default async function RootLayout({
  children,
}: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  const settings = await siteSettings();
  // The admin's texts stay out of the shop's pages; its layout adds them.
  const shopMessages = { ...(await getMessages()), Admin: undefined };

  return (
    <html
      lang={locale}
      dir={localeDirection[locale]}
      className={fontVariables}
      // The owner's own colours, in place of the ones in tokens.css.
      style={settings.theme ? themeTokens(settings.theme) : undefined}
      data-scroll-behavior="smooth"
    >
      <body className="flex min-h-dvh flex-col">
        <NextIntlClientProvider messages={shopMessages}>
          {/* Contact details from the database, for parts in the browser */}
          <SiteSettingsProvider value={settings}>
            {children}
          </SiteSettingsProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
