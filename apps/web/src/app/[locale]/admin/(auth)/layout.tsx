import { LocaleSwitcher } from '@/components/locale-switcher';
import { Logo } from '@/components/layout/logo';

// Sign-in and setup: one small card in the middle of the screen.
export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-meadow px-6 py-16">
      <Logo className="size-20 rounded-full shadow-card ring-4 ring-card" />
      <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-pop sm:p-8">
        {children}
      </div>
      <LocaleSwitcher big />
    </main>
  );
}
