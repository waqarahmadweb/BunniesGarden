import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AdminNav } from '@/components/admin/admin-nav';
import { ReminderBell } from '@/components/admin/reminder-bell';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { Skeleton } from '@/components/ui/skeleton';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { signOut } from './actions';

// The admin frame: side menu (a top row on phones), the reminders bell and
// sign-out. Each page checks the sign-in itself.
export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('Admin.nav');
  const locale = await getLocale();

  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <header className="sticky top-0 z-(--z-header) flex items-center justify-between gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur-md">
        <Link
          href="/admin/care"
          className="flex items-center gap-2 font-display text-h3 text-brand"
        >
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-full bg-meadow text-body"
          >
            🐰
          </span>
          <span className="hidden sm:inline">{site.name}</span>
        </Link>
        <div className="flex items-center gap-3">
          <Suspense fallback={<Skeleton className="size-11 rounded-full" />}>
            <ReminderBell />
          </Suspense>
          {/* Reads the address, which admin pages with an id only know per visit. */}
          <Suspense fallback={<Skeleton className="h-6 w-12" />}>
            <LocaleSwitcher />
          </Suspense>
          <Link
            href="/"
            className="hidden text-small font-bold text-brand underline underline-offset-4 sm:inline"
          >
            {t('viewSite')}
          </Link>
          <form action={signOut}>
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="rounded-full bg-chip px-4 py-2 text-small font-bold"
            >
              {t('signOut')}
            </button>
          </form>
        </div>
      </header>
      <div className="flex flex-1 flex-col lg:flex-row">
        <Suspense
          fallback={
            <div className="border-b border-border bg-card lg:w-60 lg:shrink-0 lg:border-e lg:border-b-0" />
          }
        >
          <AdminNav />
        </Suspense>
        <main className="min-w-0 flex-1 px-4 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
