'use server';

import { eq } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import {
  guides,
  litters,
  pairs,
  rabbits,
  reviews,
  type Photo,
} from '@/db/schema';
import {
  cleanPhotos,
  folderOf,
  isId,
  photoOwners,
  type PhotoOwner,
} from '@/lib/admin/photos';
import { assertAdmin } from '@/lib/auth';
import { cloudinaryAccount, destroyPhoto, signParams } from '@/lib/cloudinary';
import { shopTag } from '@/lib/shop';
import { videoCopy } from '@/lib/video';

const tables = {
  rabbit: rabbits,
  pair: pairs,
  litter: litters,
  review: reviews,
  guide: guides,
} as const;

function check(owner: PhotoOwner, id: string) {
  if (!photoOwners.includes(owner) || !isId(id))
    throw new Error('Unknown photo owner');
}

// Signs one upload, so the browser can send the file straight to Cloudinary
// (big files never pass through our server) into this owner's folder. The
// form fields it returns must be sent exactly as they are.
export async function startUpload(
  owner: PhotoOwner,
  id: string,
  kind: 'image' | 'video',
) {
  await assertAdmin();
  check(owner, id);
  const { cloudName, apiKey } = cloudinaryAccount();
  const signed = {
    folder: folderOf(owner, id),
    timestamp: String(Math.floor(Date.now() / 1000)),
    // Makes the small copy that pages play, without holding up the upload.
    ...(kind === 'video' && {
      eager: `${videoCopy}/mp4`,
      eager_async: 'true',
    }),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${cloudName}/${kind === 'video' ? 'video' : 'image'}/upload`,
    fields: {
      ...signed,
      api_key: apiKey,
      signature: await signParams(signed),
    } as Record<string, string>,
  };
}

// Saves the photo list in its new order. Any left out are deleted from
// Cloudinary too.
export async function savePhotos(
  owner: PhotoOwner,
  id: string,
  photos: Photo[],
) {
  await assertAdmin();
  check(owner, id);
  const table = tables[owner];
  const clean = cleanPhotos(owner, id, photos);

  const [current] = await db()
    .select({ photos: table.photos })
    .from(table)
    .where(eq(table.id, id));
  if (!current) throw new Error('Unknown photo owner');

  await db().update(table).set({ photos: clean }).where(eq(table.id, id));

  const kept = new Set(clean.map((photo) => photo.publicId));
  await Promise.all(
    current.photos
      .filter((photo) => !kept.has(photo.publicId))
      .map(destroyPhoto),
  );

  updateTag(shopTag);
  refresh();
  return clean;
}

// Deletes an upload that was taken out again before its rabbit, pair or
// litter was saved.
export async function discardUpload(
  owner: PhotoOwner,
  id: string,
  photo: Photo,
) {
  await assertAdmin();
  check(owner, id);
  await Promise.all(cleanPhotos(owner, id, [photo]).map(destroyPhoto));
}
