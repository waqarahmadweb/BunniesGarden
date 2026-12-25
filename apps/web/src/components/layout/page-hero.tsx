import { cn } from '@/lib/cn';

// The top band of an inner page: a big title and a short line under it, on
// the meadow green with the grass edge, like the home page.
export function PageHero({
  title,
  intro,
  edge = 'fill-canvas',
  children,
}: {
  title: string;
  intro: string;
  // The grass edge takes the colour of the section below it.
  edge?: 'fill-canvas' | 'fill-hay';
  // A button under the text.
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-meadow">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -end-24 -top-24 size-80 rounded-full bg-hay opacity-70 blur-3xl" />
      </div>
      <div className="relative mx-auto flex max-w-(--container-page) flex-col gap-4 px-6 pt-14 pb-24">
        <h1 className="intro-0 font-display text-display">{title}</h1>
        <p className="intro-1 max-w-2xl text-body text-muted">{intro}</p>
        {children}
      </div>
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        aria-hidden
        className={cn('absolute inset-x-0 bottom-0 h-12 w-full', edge)}
      >
        <path d="M0 60V30c120-22 240-22 360 0s240 22 360 0 240-22 360 0 240 22 360 0v30Z" />
      </svg>
    </section>
  );
}
