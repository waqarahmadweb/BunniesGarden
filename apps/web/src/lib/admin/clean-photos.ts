import 'server-only';
import { db } from '@/db';
import {
  guides,
  litters,
  pairs,
  rabbits,
  reviews,
  type Photo,
} from '@/db/schema';
import { cloudinaryAccount, destroyPhoto } from '@/lib/cloudinary';

// A form can stay open for a while before it is saved: leave new files alone.
const minAgeMs = 2 * 24 * 60 * 60 * 1000;

type Stored = { public_id: string; created_at: string };

// Every photo or video of ours in Cloudinary.
async function stored(kind: 'image' | 'video') {
  const { cloudName, apiKey, apiSecret } = cloudinaryAccount();
  const list: Stored[] = [];
  let cursor: string | undefined;
  do {
    const query = new URLSearchParams({
      prefix: 'bunnies-garden/',
      max_results: '500',
      ...(cursor && { next_cursor: cursor }),
    });
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/resources/${kind}/upload?${query}`,
      {
        headers: { Authorization: `Basic ${btoa(`${apiKey}:${apiSecret}`)}` },
        cache: 'no-store',
      },
    );
    if (!response.ok) throw new Error('Cloudinary did not list the files');
    const page = (await response.json()) as {
      resources: Stored[];
      next_cursor?: string;
    };
    list.push(...page.resources);
    cursor = page.next_cursor;
  } while (cursor);
  return list.map((file) => ({ ...file, video: kind === 'video' }));
}

// Deletes files that were uploaded in a form that was never saved. With
// `dryRun` it only counts them.
export async function cleanPhotos(dryRun: boolean) {
  // The files first, the database after: something saved in between is then
  // seen as used.
  const files = [...(await stored('image')), ...(await stored('video'))];
  const rows = (
    await Promise.all(
      [rabbits, pairs, litters, reviews, guides].map((table) =>
        db().select({ photos: table.photos }).from(table),
      ),
    )
  ).flat();
  const used = new Set(
    rows.flatMap((row) => row.photos.map((photo) => photo.publicId)),
  );
  const unused = files.filter(
    (file) =>
      !used.has(file.public_id) &&
      Date.now() - Date.parse(file.created_at) > minAgeMs,
  );
  if (!dryRun) {
    // A few per day are normal. The rest, if any, go tomorrow.
    await Promise.all(
      unused.slice(0, 100).map((file) => {
        const photo: Photo = {
          src: '',
          width: 0,
          height: 0,
          publicId: file.public_id,
          video: file.video,
        };
        return destroyPhoto(photo);
      }),
    );
  }
  return { files: files.length, unused: unused.length };
}
