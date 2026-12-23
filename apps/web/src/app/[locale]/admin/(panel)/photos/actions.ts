'use server';

import { eq } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { litters, pairs, rabbits, type Photo } from '@/db/schema';
import { assertAdmin } from '@/lib/auth';
import { cloudinaryAccount, destroyPhoto, signParams } from '@/lib/cloudinary';
import { shopTag } from '@/lib/shop';

export type PhotoOwner = 'rabbit' | 'pair' | 'litter';

const tables = { rabbit: rabbits, pair: pairs, litter: litters } as const;
const folderOf = (owner: PhotoOwner, id: string) =>
  `bunnies-garden/${owner}s/${id}`;
const isId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

// Signs one upload, so the browser can send the file straight to Cloudinary
// (big phone photos never pass through our server) into this owner's folder.
export async function startUpload(owner: PhotoOwner, id: string) {
  await assertAdmin();
  if (!(owner in tables) || !isId(id)) throw new Error('Unknown photo owner');
  const { cloudName, apiKey } = cloudinaryAccount();
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = folderOf(owner, id);
  return {
    url: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    apiKey,
    timestamp,
    folder,
    signature: await signParams({ folder, timestamp }),
  };
}

// Saves the photo list in its new order. Photos must be ours, from this
// owner's folder; any left out are deleted from Cloudinary too.
export async function savePhotos(
  owner: PhotoOwner,
  id: string,
  photos: Photo[],
) {
  await assertAdmin();
  if (!(owner in tables) || !isId(id)) throw new Error('Unknown photo owner');
  const table = tables[owner];
  const { cloudName } = cloudinaryAccount();
  const prefix = `https://res.cloudinary.com/${cloudName}/image/upload/`;
  const folder = folderOf(owner, id);

  const clean = photos.slice(0, 20).flatMap((photo) =>
    typeof photo.src === 'string' &&
    photo.src.startsWith(prefix) &&
    typeof photo.publicId === 'string' &&
    photo.publicId.startsWith(`${folder}/`)
      ? [
          {
            src: photo.src,
            width: Math.max(1, Math.round(Number(photo.width) || 1)),
            height: Math.max(1, Math.round(Number(photo.height) || 1)),
            publicId: photo.publicId,
          },
        ]
      : [],
  );

  const [current] = await db()
    .select({ photos: table.photos })
    .from(table)
    .where(eq(table.id, id));
  if (!current) throw new Error('Unknown photo owner');

  await db().update(table).set({ photos: clean }).where(eq(table.id, id));

  const kept = new Set(clean.map((photo) => photo.publicId));
  await Promise.all(
    current.photos
      .filter((photo) => photo.publicId && !kept.has(photo.publicId))
      .map((photo) => destroyPhoto(photo.publicId as string)),
  );

  updateTag(shopTag);
  refresh();
  return clean;
}
