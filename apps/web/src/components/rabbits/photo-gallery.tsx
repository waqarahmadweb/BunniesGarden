'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { PlayIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import type { Photo } from '@/db/schema';
import { videoSources, videoStill } from '@/lib/video';

// A big photo or video with small ones under it to switch between. With no photos yet
// it shows `fallback` (the drawings) and a "photos coming soon" line.
export function PhotoGallery({
  photos,
  alt,
  tint,
  fallback,
}: {
  photos: Photo[];
  alt: string;
  tint: string;
  fallback: React.ReactNode;
}) {
  const t = useTranslations('Gallery');
  const [index, setIndex] = useState(0);
  const current = photos[index];

  return (
    <div className="flex flex-col gap-3">
      <div
        className={cn(
          'relative grid aspect-square place-items-center overflow-hidden rounded-xl shadow-pop',
          tint,
        )}
      >
        {current?.video ? (
          <video
            key={current.src}
            controls
            playsInline
            preload="none"
            poster={videoStill(current.src, 1200)}
            aria-label={t('videoOf', { name: alt })}
            className="absolute inset-0 size-full bg-ink object-contain"
          >
            {videoSources(current.src).map((source) => (
              <source key={source} src={source} />
            ))}
          </video>
        ) : current ? (
          <Image
            key={current.src}
            src={current.src}
            alt={t('photoOf', {
              name: alt,
              number: index + 1,
              total: photos.length,
            })}
            fill
            priority
            sizes="(min-width: 1024px) 36rem, 100vw"
            className="object-cover motion-safe:animate-pop"
          />
        ) : (
          fallback
        )}
      </div>

      {photos.length > 1 ? (
        <ul className="grid grid-cols-5 gap-2">
          {photos.map((photo, photoIndex) => (
            <li key={photo.src}>
              <button
                type="button"
                onClick={() => setIndex(photoIndex)}
                aria-label={t('show', { number: photoIndex + 1 })}
                aria-current={photoIndex === index}
                className={cn(
                  'relative block aspect-square w-full overflow-hidden rounded-lg ring-brand transition',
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
      ) : (
        photos.length === 0 && (
          <p className="text-center text-small text-muted">{t('soon')}</p>
        )
      )}
    </div>
  );
}
