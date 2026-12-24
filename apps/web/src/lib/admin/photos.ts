import 'server-only';
import type { Photo } from '@/db/schema';
import { cloudinaryAccount } from '@/lib/cloudinary';

export type PhotoOwner = 'rabbit' | 'pair' | 'litter' | 'review' | 'guide';
export const photoOwners: readonly PhotoOwner[] = [
  'rabbit',
  'pair',
  'litter',
  'review',
  'guide',
];
const maxPhotos = 20;
const maxPhotoName = 60;

// Each rabbit, pair, litter, review and guide keeps its files in its own folder.
export const folderOf = (owner: PhotoOwner, id: string) =>
  `bunnies-garden/${owner}s/${id}`;

export const isId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

// The photos and videos from a list that are really ours, from this owner's
// folder. Everything else is dropped: the browser is never trusted.
export function cleanPhotos(
  owner: PhotoOwner,
  id: string,
  list: unknown,
): Photo[] {
  if (!Array.isArray(list)) return [];
  const { cloudName } = cloudinaryAccount();
  const folder = folderOf(owner, id);
  const cut = (value: unknown) =>
    typeof value === 'string' ? value.trim().slice(0, maxPhotoName) : '';
  return list.slice(0, maxPhotos).flatMap((photo: Partial<Photo> | null) => {
    if (typeof photo?.src !== 'string' || typeof photo.publicId !== 'string')
      return [];
    const video = photo.video === true;
    const prefix = `https://res.cloudinary.com/${cloudName}/${video ? 'video' : 'image'}/upload/`;
    if (
      !photo.src.startsWith(prefix) ||
      !photo.publicId.startsWith(`${folder}/`)
    )
      return [];
    return [
      {
        src: photo.src,
        width: Math.max(1, Math.round(Number(photo.width) || 1)),
        height: Math.max(1, Math.round(Number(photo.height) || 1)),
        publicId: photo.publicId,
        ...(video && { video }),
        ...(owner === 'guide' && {
          nameEn: cut(photo.nameEn),
          nameUr: cut(photo.nameUr),
        }),
      },
    ];
  });
}

// A new rabbit, pair or litter: the id its photos were uploaded under, and
// those photos, both from the form.
export function newWithPhotos(owner: PhotoOwner, data: FormData) {
  const given = String(data.get('newId') ?? '');
  const id = isId(given) ? given : crypto.randomUUID();
  let list: unknown;
  try {
    list = JSON.parse(String(data.get('photos') ?? '[]'));
  } catch {
    list = [];
  }
  return { id, photos: cleanPhotos(owner, id, list) };
}
