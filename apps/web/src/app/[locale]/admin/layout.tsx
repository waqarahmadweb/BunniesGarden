import { getTranslations } from 'next-intl/server';

export async function generateMetadata() {
  const t = await getTranslations('Admin');
  return {
    title: { default: t('title'), template: `%s | ${t('title')}` },
    robots: { index: false, follow: false },
  };
}

// The admin is for the owner only: kept out of search, guarded per page.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
