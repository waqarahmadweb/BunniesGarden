import { NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { webAppName } from '@/lib/web-app';

export async function generateMetadata() {
  const t = await getTranslations('Admin');
  return {
    title: { default: t('title'), template: `%s | ${t('title')}` },
    robots: { index: false, follow: false },
    // The admin installs as its own app, with its own icon.
    manifest: '/admin.webmanifest',
    appleWebApp: { title: webAppName.admin.short },
    icons: {
      icon: '/app-icons/admin-192.png',
      apple: '/app-icons/admin-maskable.png',
    },
  };
}

// The admin is for the owner only: kept out of search, guarded per page.
// Its provider sends every text, with the admin's own.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <NextIntlClientProvider>{children}</NextIntlClientProvider>;
}
