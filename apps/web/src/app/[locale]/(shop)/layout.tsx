import { Analytics } from '@vercel/analytics/next';
import { Suspense } from 'react';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { siteSettings } from '@/lib/settings';

// Public pages share the header and footer; the admin has its own layout.
export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter contact={await siteSettings()} />
      {/* Visitor stats (Vercel Web Analytics), shop pages only so the
          owner's admin visits don't count. Reads the address per visit. */}
      <Suspense>
        <Analytics />
      </Suspense>
    </>
  );
}
