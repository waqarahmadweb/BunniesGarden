import type { Metadata } from 'next';
import { site } from '@/config/site';
import type { Photo } from '@/db/schema';
import type { Locale } from '@/i18n/routing';

// Shared link details, so every link preview names the shop and shows its
// picture (app/opengraph-image.tsx). Named here because a page's own share
// details replace the picture file's.
export const openGraphBase = (locale: Locale) =>
  ({
    siteName: site.name,
    type: 'website',
    locale: locale === 'ur' ? 'ur_PK' : 'en_PK',
    images: [
      { url: '/opengraph-image', width: 1200, height: 630, alt: site.name },
    ],
  }) satisfies Metadata['openGraph'];

// A page's own photo for its link preview, cut by Cloudinary to the 1200 by
// 630 size previews use, as a JPEG (WhatsApp shows no WebP or AVIF).
export function shareImage(photo: Photo | undefined, alt: string) {
  const marker = '/image/upload/';
  if (!photo?.src.includes(marker)) return undefined;
  return {
    url: photo.src.replace(
      marker,
      `${marker}c_fill,g_auto,w_1200,h_630,f_jpg,q_auto/`,
    ),
    width: 1200,
    height: 630,
    alt,
  };
}

// The metadata for a page with its own photo; without one the page keeps
// the shop's picture.
export function shareMetadata(
  locale: Locale,
  title: string,
  description: string,
  photos: Photo[],
): Metadata {
  // The first real photo: link previews can't show a video.
  const image = shareImage(
    photos.find((photo) => !photo.video),
    title,
  );
  return {
    title,
    description,
    ...(image && {
      openGraph: {
        ...openGraphBase(locale),
        title,
        description,
        images: [image],
      },
    }),
  };
}
