'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useRef, useState, useTransition } from 'react';
import {
  discardUpload,
  savePhotos,
  startUpload,
} from '@/app/[locale]/admin/(panel)/photos/actions';
import {
  ArrowIcon,
  PlayIcon,
  PlusIcon,
  SpinnerIcon,
  TrashIcon,
} from '@/components/ui/icons';
import type { Photo } from '@/db/schema';
import type { PhotoOwner } from '@/lib/admin/photos';
import { cn } from '@/lib/cn';
import { shrinkImage } from '@/lib/shrink-image';
import { BilingualField } from './bilingual-field';

const maxPhotos = 20;
// Cloudinary's own limits. Photos are made small first, so they stay far
// below theirs.
const maxImageBytes = 10 * 1024 * 1024;
const maxVideoBytes = 100 * 1024 * 1024;

type PhotoError = 'type' | 'size' | 'videoSize' | 'upload' | 'save' | null;

// Some phones give a file no type, so its name counts too.
const kindOf = (file: File) =>
  file.type.startsWith('video/') || /\.(mp4|mov|webm|m4v)$/i.test(file.name)
    ? 'video'
    : file.type.startsWith('image/') || /\.(heic|heif)$/i.test(file.name)
      ? 'image'
      : null;

// Upload, reorder and remove photos and videos. Files go straight from the
// browser to Cloudinary. For something saved already the list is saved after
// each change; as a `draft` (inside the form of something new) the list goes
// along with the form.
export function PhotoManager({
  owner,
  id,
  initial = [],
  draft = false,
  onBusy,
}: {
  owner: PhotoOwner;
  id: string;
  initial?: Photo[];
  draft?: boolean;
  // Tells the form to wait while files are on their way.
  onBusy?: (busy: boolean) => void;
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
  // The list as it is right now, also for work that began before a change.
  const latest = useRef(initial);
  const nameTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const named = owner === 'guide';

  const put = (next: Photo[]) => {
    latest.current = next;
    setPhotos(next);
  };

  const save = (next: Photo[]) => {
    const previous = latest.current;
    put(next);
    if (draft) return;
    startSaving(async () => {
      try {
        const saved = await savePhotos(owner, id, next);
        // Something changed meanwhile: that is newer, and saves by itself.
        if (latest.current === next) put(saved);
      } catch {
        if (latest.current === next) put(previous);
        setError('save');
      }
    });
  };

  // A name is saved a moment after the last letter, or after its Urdu arrives.
  const rename = (src: string, names: Pick<Photo, 'nameEn' | 'nameUr'>) => {
    put(
      latest.current.map((photo) =>
        photo.src === src ? { ...photo, ...names } : photo,
      ),
    );
    if (draft) return;
    clearTimeout(nameTimer.current);
    nameTimer.current = setTimeout(() => {
      const list = latest.current;
      startSaving(async () => {
        try {
          await savePhotos(owner, id, list);
        } catch {
          // The words stay on screen, to try again.
          setError('save');
        }
      });
    }, 1000);
  };

  const remove = (photo: Photo) => {
    setRemoving(null);
    save(photos.filter((other) => other.src !== photo.src));
    // A draft has no saved list to compare with, so its file goes by itself.
    // A file that stays behind does no harm.
    if (draft) discardUpload(owner, id, photo).catch(() => {});
  };

  const uploadOne = async (
    file: File,
    kind: 'image' | 'video',
  ): Promise<Photo> => {
    const body = new FormData();
    const small = kind === 'image' ? await shrinkImage(file) : file;
    if (small.size > (kind === 'image' ? maxImageBytes : maxVideoBytes))
      throw new Error(kind === 'image' ? 'size' : 'videoSize');
    body.append('file', small, file.name);
    const signed = await startUpload(owner, id, kind);
    for (const [key, value] of Object.entries(signed.fields))
      body.append(key, value);
    const response = await fetch(signed.url, { method: 'POST', body });
    if (!response.ok) throw new Error('upload');
    const result = (await response.json()) as {
      secure_url: string;
      width: number;
      height: number;
      public_id: string;
    };
    return {
      src: result.secure_url,
      width: result.width,
      height: result.height,
      publicId: result.public_id,
      ...(kind === 'video' && { video: true }),
    };
  };

  const upload = async (files: File[]) => {
    setError(null);
    const chosen = files.slice(0, maxPhotos - photos.length);
    if (chosen.length === 0) return;

    setProgress({ done: 0, total: chosen.length });
    onBusy?.(true);
    const added: Photo[] = [];
    // One at a time: phones run out of memory shrinking many photos at once.
    for (const file of chosen) {
      const kind = kindOf(file);
      try {
        if (!kind) throw new Error('type');
        added.push(await uploadOne(file, kind));
      } catch (problem) {
        const code = problem instanceof Error ? problem.message : '';
        setError(
          code === 'type' || code === 'size' || code === 'videoSize'
            ? code
            : 'upload',
        );
      }
      setProgress(
        (current) => current && { ...current, done: current.done + 1 },
      );
    }
    setProgress(null);
    onBusy?.(false);
    if (added.length > 0) save([...latest.current, ...added]);
  };

  const move = (from: number, to: number) => {
    const next = [...photos];
    const [photo] = next.splice(from, 1);
    next.splice(to, 0, photo);
    save(next);
  };

  // Files can't change while others are on their way: the list would mix up.
  const locked = Boolean(progress) || saving;

  return (
    <section
      className={cn(
        'flex flex-col gap-4 rounded-xl p-5',
        draft
          ? 'border-2 border-border sm:col-span-2'
          : 'bg-card shadow-card sm:p-8',
      )}
    >
      {draft && (
        <input type="hidden" name="photos" value={JSON.stringify(photos)} />
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-h2">{t('title')}</h2>
          <p className="text-small text-muted">{t('intro')}</p>
          {named && <p className="text-small text-muted">{t('namesHint')}</p>}
        </div>
        <div className="flex items-center gap-3">
          {locked && <SpinnerIcon className="size-5 text-brand" />}
          <button
            type="button"
            onClick={() => input.current?.click()}
            disabled={locked || photos.length >= maxPhotos}
            className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-body font-bold text-white disabled:opacity-60"
          >
            <PlusIcon className="size-5" />
            {progress ? t('uploading', progress) : t('add')}
          </button>
          <input
            ref={input}
            type="file"
            accept="image/*,video/*,.heic,.heif"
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
          {t(
            owner === 'review'
              ? 'emptyReview'
              : owner === 'guide'
                ? 'emptyGuide'
                : 'empty',
          )}
        </p>
      ) : (
        <ol
          className={cn(
            'grid gap-3',
            // Room to write under each one.
            named
              ? 'sm:grid-cols-2'
              : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
          )}
        >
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
                  alt={t(photo.video ? 'videoOf' : 'photoOf', {
                    number: index + 1,
                  })}
                  fill
                  sizes="12rem"
                  className="object-cover"
                />
                {photo.video && (
                  <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-ink/70 text-white">
                    <PlayIcon className="size-7" />
                  </span>
                )}
                {index === 0 && (
                  <span className="absolute start-2 top-2 rounded-full bg-brand px-2 py-0.5 text-tiny font-bold text-white">
                    {t('cover')}
                  </span>
                )}
              </div>

              {named && (
                <BilingualField
                  name={`photo-${photo.publicId ?? photo.src}`}
                  labelEn={t('nameEn')}
                  labelUr={t('nameUr')}
                  en={photo.nameEn}
                  ur={photo.nameUr}
                  maxLength={60}
                  onChange={({ en, ur }) =>
                    rename(photo.src, {
                      ...(en !== undefined && { nameEn: en }),
                      ...(ur !== undefined && { nameUr: ur }),
                    })
                  }
                />
              )}

              {/* Big enough for a thumb: every button is 44 pixels high. */}
              {removing === photo.src ? (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => remove(photo)}
                    className="min-h-11 rounded-full bg-error px-3 text-small font-bold text-white disabled:opacity-60"
                  >
                    {t('removeSure')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRemoving(null)}
                    className="min-h-11 rounded-full bg-card px-3 text-small font-bold ring-1 ring-border"
                  >
                    {t('cancel')}
                  </button>
                </div>
              ) : (
                <div className="mt-auto flex flex-col gap-2">
                  {index > 0 && (
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => move(index, 0)}
                      className="min-h-11 rounded-full bg-meadow px-3 text-small font-bold text-brand disabled:opacity-40"
                    >
                      {t('makeCover')}
                    </button>
                  )}
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => move(index, index - 1)}
                      disabled={locked || index === 0}
                      aria-label={t('earlier')}
                      className="grid min-h-11 place-items-center rounded-lg bg-card ring-1 ring-border disabled:opacity-40"
                    >
                      <ArrowIcon className="size-5 rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(index, index + 1)}
                      disabled={locked || index === photos.length - 1}
                      aria-label={t('later')}
                      className="grid min-h-11 place-items-center rounded-lg bg-card ring-1 ring-border disabled:opacity-40"
                    >
                      <ArrowIcon className="size-5" />
                    </button>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => setRemoving(photo.src)}
                      aria-label={t('remove')}
                      className="grid min-h-11 place-items-center rounded-lg bg-error-soft text-error disabled:opacity-40"
                    >
                      <TrashIcon className="size-5" />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
