import { LocaleSwitcher } from '@/components/locale-switcher';

// Sign-in and setup: one small card in the middle of the screen.
export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-meadow px-6 py-16">
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-full bg-card text-h2 shadow-card"
      >
        🐰
      </span>
      <div className="w-full max-w-md rounded-xl bg-card p-6 shadow-pop sm:p-8">
        {children}
      </div>
      <LocaleSwitcher />
    </main>
  );
}
