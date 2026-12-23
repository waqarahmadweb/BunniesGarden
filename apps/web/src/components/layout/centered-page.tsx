// A short message page (not found, error): one column, centred on screen.
export function CenteredPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-(--container-prose) flex-1 flex-col justify-center gap-4 px-6 py-20">
      {children}
    </main>
  );
}
