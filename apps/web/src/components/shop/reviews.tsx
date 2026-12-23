import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ShopReview } from '@/lib/shop';
import { Stars } from './stars';

// What buyers said, newest first. Hidden until there is one.
export function Reviews({ reviews }: { reviews: ShopReview[] }) {
  const t = useTranslations('Reviews');
  if (reviews.length === 0) return null;

  return (
    <section className="mx-auto max-w-(--container-page) px-6 py-16">
      <h2 className="reveal mb-8 font-display text-h1">{t('title')}</h2>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id} className="reveal">
            <figure className="flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card">
              {review.photo && (
                <div className="relative aspect-4/3">
                  <Image
                    src={review.photo.src}
                    alt={t('photoOf', { name: review.name })}
                    fill
                    sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col gap-3 p-5">
                <Stars count={review.stars} />
                <blockquote className="text-body whitespace-pre-line wrap-anywhere">
                  {review.text}
                </blockquote>
                <figcaption className="mt-auto text-small font-bold text-muted">
                  {review.name}
                  {review.city && `, ${review.city}`}
                </figcaption>
              </div>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
