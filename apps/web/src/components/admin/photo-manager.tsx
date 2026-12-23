'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRef, useState, useTransition } from 'react';
import {
  savePhotos,
  startUpload,
  type PhotoOwner,
} from '@/app/[locale]/admin/(panel)/photos/actions';
import { CloseIcon, PlusIcon, SpinnerIcon } from '@/components/ui/icons';
import type { Photo } from '@/db/schema';
import { cn } from '@/lib/cn';

const maxPhotos = 20;
const maxBytes = 10 * 1024 * 1024;
const types = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
];

type PhotoError = 'type' | 'size' | 'upload' | 'save' | null;

// Upload, reorder and remove an owner's photos. Files go straight from the
// browser to Cloudinary; the list is saved after each change.
export function PhotoManager({
  owner,
  id,
  initial,
}: {
  owner: PhotoOwner;
  id: string;
  initial: Photo[];
}) {
  const t = useTranslations('Admin.photos');
  const [photos, setPhotos] = useState(initial);
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const [error, setError] = useState<PhotoError>(null);
  const [removing, setRemoving] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  const save = (next: Photo[]) => {
    const previous = photos;
    setPhotos(next);
    startSaving(async () => {
      try {
        setPhotos(await savePhotos(owner, id, next));
      } catch {
        setPhotos(previous);
        setError('save');
      }
    });
  };

  const upload = async (files: File[]) => {
    setError(null);
    const room = maxPhotos - photos.length;
    const chosen = files.slice(0, room);
    if (chosen.some((file) => !types.includes(file.type)))
      return setError('type');
    if (chosen.some((file) => file.size > maxBytes)) return setError('size');
    if (chosen.length === 0) return;

    setProgress({ done: 0, total: chosen.length });
    const added: Photo[] = [];
    for (const file of chosen) {
      try {
        const signed = await startUpload(owner, id);
        const body = new FormData();
        body.append('file', file);
        body.append('api_key', signed.apiKey);
        body.append('timestamp', String(signed.timestamp));
        body.append('folder', signed.folder);
        body.append('signature', signed.signature);
        const response = await fetch(signed.url, { method: 'POST', body });
        if (!response.ok) throw new Error('upload failed');
        const result = (await response.json()) as {
          secure_url: string;
          width: number;
          height: number;
          public_id: string;
        };
        added.push({
          src: result.secure_url,
          width: result.width,
          height: result.height,
          publicId: result.public_id,
        });
      } catch {
        setError('upload');
      }
      setProgress(
        (current) => current && { ...current, done: current.done + 1 },
      );
    }
    setProgress(null);
    if (added.length > 0) save([...photos, ...added]);
  };

  const move = (from: number, to: number) => {
    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);
    save(next);
  };

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-card sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-h2">{t('title')}</h2>
          <p className="text-small text-muted">{t('intro')}</p>
        </div>
        <div className="flex items-center gap-3">
          {(saving || progress) && (
            <SpinnerIcon className="size-5 text-brand" />
          )}
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={Boolean(progress) || photos.length >= maxPhotos}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-body font-bold text-white disabled:opacity-60"
          >
            <PlusIcon className="size-5" />
            {progress ? t('uploading', progress) : t('add')}
          </button>
          <input
            ref={input}
            type="file"
            accept={types.join(',')}
            multiple
            hidden
            onChange={(event) => {
              void upload([...(event.target.files ?? [])]);
              event.target.value = '';
            }}
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-error-soft p-3 text-small font-bold text-error"
        >
          {t(`errors.${error}`)}
        </p>
      )}

      {photos.length === 0 ? (
        <p className="rounded-lg bg-meadow p-4 text-small text-muted">
          {t('empty')}
        </p>
      ) : (
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <li
              key={photo.publicId ?? photo.src}
              className={cn(
                'flex flex-col gap-2 rounded-lg bg-canvas p-2 motion-safe:animate-pop',
                index === 0 && 'ring-4 ring-brand',
              )}
            >
              <div className="relative aspect-square overflow-hidden rounded-md">
                <Image
                  src={photo.src}
                  alt={t('photoOf', { number: index + 1 })}
                  fill
                  sizes="12rem"
                  className="object-cover"
                />
                {index === 0 && (
                  <span className="absolute start-2 top-2 rounded-full bg-brand px-2 py-0.5 text-tiny font-bold text-white">
                    {t('cover')}
                  </span>
                )}
              </div>

              {removing === photo.src ? (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRemoving(null);
                      save(photos.filter((other) => other.src !== photo.src));
                    }}
                    className="rounded-full bg-error px-3 py-1.5 text-tiny font-bold text-white"
                  >
                    {t('removeSure')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving(null)}
                    className="rounded-full px-3 py-1.5 text-tiny font-bold"
                  >
                    {t('cancel')}
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-1">
                  {index > 0 && (
                    <button
                      type="button"
                      onClick={() => move(index, 0)}
                      className="rounded-full bg-card px-2.5 py-1 text-tiny font-bold ring-1 ring-border"
                    >
                      {t('makeCover')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => move(index, index - 1)}
                    disabled={index === 0}
                    aria-label={t('earlier')}
                    className="grid size-7 place-items-center rounded-full bg-card text-small ring-1 ring-border disabled:opacity-40"
                  >
                    <span aria-hidden className="rtl:-scale-x-100">
                      ‹
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => move(index, index + 1)}
                    disabled={index === photos.length - 1}
                    aria-label={t('later')}
                    className="grid size-7 place-items-center rounded-full bg-card text-small ring-1 ring-border disabled:opacity-40"
                  >
                    <span aria-hidden className="rtl:-scale-x-100">
                      ›
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving(photo.src)}
                    aria-label={t('remove')}
                    className="ms-auto grid size-7 place-items-center rounded-full bg-card text-error ring-1 ring-border"
                  >
                    <CloseIcon className="size-4" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
