import { headers } from 'next/headers';
import { connection } from 'next/server';
import { getLocale, getTranslations } from 'next-intl/server';
import { Suspense } from 'react';
import { AdminNav } from '@/components/admin/admin-nav';
import { ReminderBell } from '@/components/admin/reminder-bell';
import { LocaleSwitcher } from '@/components/locale-switcher';
import { ShopIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/skeleton';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { newOrderCount } from '@/lib/admin/orders';
import { auth } from '@/lib/auth';
import { cn } from '@/lib/cn';
import { signOut } from './actions';
import { Logo } from '@/components/layout/logo';

// The menu with the count of new orders, for the signed-in owner only.
async function Nav() {
  await connection();
  // Read the request first: it waits for a visitor, so the build never
  // sets up sign-in (it has no secrets).
  const requestHeaders = await headers();
  const current = await auth().api.getSession({ headers: requestHeaders });
  return (
    <AdminNav
      newOrders={current ? await newOrderCount() : 0}
      signOut={<SignOut className="w-full py-3 text-body" />}
    />
  );
}

async function SignOut({ className }: { className: string }) {
  const t = await getTranslations('Admin.nav');
  return (
    <form action={signOut}>
      <input type="hidden" name="locale" value={await getLocale()} />
      <button
        type="submit"
        className={cn('rounded-full bg-chip px-4 font-bold', className)}
      >
        {t('signOut')}
      </button>
    </form>
  );
}

// The admin frame: side menu (a bar at the bottom on phones), the reminders bell and
// sign-out. Each page checks the sign-in itself.
export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations('Admin.nav');

  return (
    <div className="flex flex-1 flex-col bg-canvas">
      <header className="sticky top-0 z-(--z-header) flex items-center justify-between gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur-md">
        <Link
          href="/admin/overview"
          className="flex items-center gap-2 font-display text-h3 text-brand"
        >
          <Logo className="size-10" />
          <span className="hidden sm:inline">{site.name}</span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Suspense fallback={<Skeleton className="size-11 rounded-full" />}>
            <ReminderBell />
          </Suspense>
          {/* Reads the address, which admin pages with an id only know per visit. */}
          <Suspense fallback={<Skeleton className="h-11 w-24 rounded-full" />}>
            <LocaleSwitcher />
          </Suspense>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-brand px-4 text-small font-bold text-white sm:text-body"
          >
            <ShopIcon className="size-5" />
            {t('viewSite')}
          </Link>
          {/* On phones it is in the menu, under "More". */}
          <div className="hidden lg:block">
            <SignOut className="min-h-11 text-small" />
          </div>
        </div>
      </header>
      <div className="flex flex-1 flex-col lg:flex-row">
        <Suspense
          fallback={
            <div className="hidden border-e border-border bg-card lg:block lg:w-60 lg:shrink-0" />
          }
        >
          <Nav />
        </Suspense>
        <main className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-8 lg:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
