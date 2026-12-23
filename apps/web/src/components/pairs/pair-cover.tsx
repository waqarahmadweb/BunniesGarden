import Image from 'next/image';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { sexTint } from '@/components/rabbits/sex';
import { HeartIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';
import type { ShopPair } from '@/lib/demo/shop';

// A pair's cover: its own photo of the two together when there is one,
// otherwise each rabbit side by side with a heart between them.
export function PairCover({
  pair,
  alt,
  sizes,
  fill = false,
}: {
  pair: ShopPair;
  alt: string;
  sizes: string;
  // Fill the parent's height (a gallery frame) instead of a 2:1 strip.
  fill?: boolean;
}) {
  const shape = fill ? 'h-full' : 'h-48 sm:h-56';
  const photo = pair.photos[0];

  if (photo) {
    return (
      <div className={cn('relative overflow-hidden', shape)}>
        <Image
          src={photo.src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div className={cn('relative grid grid-cols-2', shape)}>
      {[pair.male, pair.female].map((rabbit) => (
        <div
          key={rabbit.id}
          className={cn(
            'relative overflow-hidden px-6 pt-8 pb-4 sm:px-8',
            sexTint[rabbit.sex],
          )}
        >
          <RabbitPicture
            photos={rabbit.photos}
            coat={rabbit.coat}
            lop={rabbit.lop}
            alt={rabbit.name}
            sizes={`(min-width: 768px) 18rem, 50vw`}
            artClassName="mx-auto h-full max-w-full motion-safe:group-hover:animate-hop"
          />
        </div>
      ))}
      <span className="absolute inset-0 m-auto grid size-12 place-items-center rounded-full bg-accent text-white ring-4 ring-card motion-safe:animate-heartbeat">
        <HeartIcon className="size-6" />
      </span>
    </div>
  );
}
