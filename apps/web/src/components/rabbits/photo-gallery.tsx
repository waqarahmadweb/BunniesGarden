'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { ChevronIcon, PlayIcon } from '@/components/ui/icons';
import type { Photo } from '@/db/schema';
import { cn } from '@/lib/cn';
import { videoSources, videoStill } from '@/lib/video';

// Slides a row so that one of its items is in view. By its own measure, not
// scrollIntoView, which would move the whole page too.
function slideTo(row: HTMLElement | null, index: number, center = false) {
  const item = row?.children[index] as HTMLElement | undefined;
  if (!row || !item) return;
  const gap = center ? (row.clientWidth - item.offsetWidth) / 2 : 0;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  row.scrollTo({
    left: item.offsetLeft - gap,
    behavior: calm ? 'instant' : 'smooth',
  });
}

// Photos and videos side by side, to swipe through on a phone, or with the
// arrows, the arrow keys and the small pictures below. With no photos yet it
// shows `fallback` (the drawings).
export function PhotoGallery({
  photos,
  alt,
  tint,
  fallback,
}: {
  // With a name, it shows under the photo.
  photos: (Photo & { name?: string })[];
  alt: string;
  tint: string;
  fallback: React.ReactNode;
}) {
  const t = useTranslations('Gallery');
  const [index, setIndex] = useState(0);
  const slides = useRef<HTMLUListElement>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const many = photos.length > 1;
  const hasNames = photos.some((photo) => photo.name);

  // The slide in view is the current one, however the visitor got there.
  useEffect(() => {
    const row = slides.current;
    if (!row) return;
    const watch = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setIndex([...row.children].indexOf(entry.target));
          // A video that was swiped away stops talking.
          else entry.target.querySelector('video')?.pause();
        }
      },
      { root: row, threshold: 0.6 },
    );
    for (const slide of row.children) watch.observe(slide);
    return () => watch.disconnect();
  }, [photos.length]);

  useEffect(() => slideTo(thumbs.current, index, true), [index]);

  // Past the last one it starts again.
  const move = (by: -1 | 1) =>
    slideTo(slides.current, (index + by + photos.length) % photos.length);

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    // A video uses the arrows itself.
    if (!many || (event.target as Element).closest('video')) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    // In Urdu the next photo is on the left.
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    move((event.key === 'ArrowRight') === isRtl ? -1 : 1);
  };

  const arrow = (by: -1 | 1) => (
    <button
      type="button"
      onClick={() => move(by)}
      aria-label={by === 1 ? t('next') : t('previous')}
      className={cn(
        'absolute inset-y-0 my-auto grid size-12 place-items-center rounded-full bg-card/90 text-ink shadow-pop transition duration-(--duration-fast) hover:bg-card hover:text-brand active:scale-95',
        by === 1 ? 'end-3' : 'start-3',
      )}
    >
      <ChevronIcon
        className={cn(
          'size-6',
          by === 1 ? '-rotate-90 rtl:rotate-90' : 'rotate-90 rtl:-rotate-90',
        )}
      />
    </button>
  );

  return (
    <section
      aria-label={t('label', { name: alt })}
      onKeyDown={onKeyDown}
      className="flex min-w-0 flex-col gap-3"
    >
      <div
        className={cn(
          'relative aspect-square overflow-hidden rounded-xl shadow-pop',
          tint,
        )}
      >
        {photos.length === 0 ? (
          <div className="grid size-full place-items-center">{fallback}</div>
        ) : (
          <ul
            ref={slides}
            className="no-scrollbar relative flex size-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          >
            {photos.map((photo, photoIndex) => (
              <li
                key={photo.src}
                className="relative size-full shrink-0 snap-center snap-always"
              >
                {photo.video ? (
                  <video
                    controls
                    playsInline
                    preload="none"
                    poster={videoStill(photo.src, 1200)}
                    aria-label={t('videoOf', { name: photo.name || alt })}
                    className="absolute inset-0 size-full bg-ink object-contain"
                  >
                    {videoSources(photo.src).map((source) => (
                      <source key={source} src={source} />
                    ))}
                  </video>
                ) : (
                  <Image
                    src={photo.src}
                    alt={t('photoOf', {
                      name: photo.name || alt,
                      number: photoIndex + 1,
                      total: photos.length,
                    })}
                    fill
                    priority={photoIndex === 0}
                    sizes="(min-width: 1024px) 36rem, 100vw"
                    className="object-cover"
                  />
                )}
              </li>
            ))}
          </ul>
        )}
        {many && (
          <>
            {arrow(-1)}
            {arrow(1)}
            <p
              aria-live="polite"
              className="absolute end-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-small font-bold text-white"
            >
              <span className="sr-only">
                {t('photoOf', {
                  name: alt,
                  number: index + 1,
                  total: photos.length,
                })}
              </span>
              <bdi aria-hidden dir="ltr">
                {index + 1} / {photos.length}
              </bdi>
            </p>
          </>
        )}
      </div>

      {/* Its line stays when a photo has no name, so nothing jumps. */}
      {hasNames && (
        <p
          aria-live="polite"
          className="min-h-8 text-center font-display text-h3 wrap-anywhere"
        >
          {photos[index]?.name}
        </p>
      )}

      {many && (
        <ul
          ref={thumbs}
          className="no-scrollbar relative flex gap-2 overflow-x-auto p-1"
        >
          {photos.map((photo, photoIndex) => (
            <li key={photo.src} className="shrink-0">
              <button
                type="button"
                onClick={() => slideTo(slides.current, photoIndex)}
                aria-label={t('show', { number: photoIndex + 1 })}
                aria-current={photoIndex === index}
                className={cn(
                  'relative block size-18 overflow-hidden rounded-lg ring-brand transition sm:size-22',
                  photoIndex === index
                    ? 'ring-4'
                    : 'opacity-80 hover:opacity-100',
                )}
              >
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes="6rem"
                  className="object-cover"
                />
                {photo.video && (
                  <span className="absolute inset-0 m-auto grid size-8 place-items-center rounded-full bg-ink/70 text-white">
                    <PlayIcon className="size-5" />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
