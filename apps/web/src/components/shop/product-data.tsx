import { env } from '@/config/env';
import { site } from '@/config/site';
import type { Photo } from '@/db/schema';

const stock = {
  for_sale: 'https://schema.org/InStock',
  reserved: 'https://schema.org/LimitedAvailability',
  sold: 'https://schema.org/SoldOut',
} as const;

// Price and availability for search engines, as they read it (JSON-LD).
export function ProductData({
  name,
  description,
  path,
  price,
  status,
  photos,
}: {
  name: string;
  description: string;
  path: string;
  price: number;
  status: keyof typeof stock;
  photos: Photo[];
}) {
  const url = env.NEXT_PUBLIC_SITE_URL + path;
  const images = photos.flatMap((photo) => (photo.video ? [] : [photo.src]));
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    ...(description && { description }),
    ...(images.length > 0 && { image: images }),
    url,
    offers: {
      '@type': 'Offer',
      url,
      price,
      priceCurrency: site.currency,
      availability: stock[status],
      seller: { '@type': 'Organization', name: site.name },
    },
  };
  return (
    <script
      type="application/ld+json"
      // "<" is written as a code, so no text can end the script early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replaceAll('<', '\\u003c'),
      }}
    />
  );
}
