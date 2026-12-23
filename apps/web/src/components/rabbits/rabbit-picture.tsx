import Image from 'next/image';
import type { Photo } from '@/lib/demo/rabbits';
import { RabbitArt } from './rabbit-art';

// A rabbit's cover: its first photo filling the panel it sits in (the panel
// must be `relative`), or the drawing until a photo is uploaded.
export function RabbitPicture({
  photos,
  coat,
  lop,
  alt,
  sizes,
  artClassName,
}: {
  photos: Photo[];
  coat: string;
  lop: boolean;
  alt: string;
  // How wide the panel is on screen, so phones get a small file.
  sizes: string;
  artClassName?: string;
}) {
  const cover = photos[0];
  if (!cover)
    return <RabbitArt coat={coat} lop={lop} className={artClassName} />;

  return (
    <Image
      src={cover.src}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover"
    />
  );
}
