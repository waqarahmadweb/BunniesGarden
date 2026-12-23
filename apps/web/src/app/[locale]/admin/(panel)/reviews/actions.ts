'use server';

import { eq } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { reviews } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { newWithPhotos } from '@/lib/admin/photos';
import { reviewById } from '@/lib/admin/reviews';
import { assertAdmin } from '@/lib/auth';
import { destroyPhoto } from '@/lib/cloudinary';
import { shopTag } from '@/lib/shop';

export type ReviewFormState = {
  errors: { name?: 'name'; text?: 'text' };
  saved: number;
};

const localeOf = (data: FormData): Locale => {
  const value = String(data.get('locale'));
  return routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
};

// Adds a review (no id) or saves changes to one (with id).
export async function saveReview(
  previous: ReviewFormState,
  data: FormData,
): Promise<ReviewFormState> {
  await assertAdmin();
  const text = (key: string, max: number) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const id = text('id', 40);
  if (id && !(await reviewById(id))) return previous;

  const stars = Number(text('stars', 1));
  const input = {
    name: text('name', 60),
    city: text('city', 60),
    stars: stars >= 1 && stars <= 5 ? Math.round(stars) : 5,
    textEn: text('textEn', 800),
    textUr: text('textUr', 800),
    published: data.get('published') === 'on',
  };
  const errors: ReviewFormState['errors'] = {};
  if (!input.name) errors.name = 'name';
  if (!input.textEn) errors.text = 'text';
  if (Object.keys(errors).length > 0) return { ...previous, errors };

  if (id) {
    await db().update(reviews).set(input).where(eq(reviews.id, id));
    updateTag(shopTag);
    refresh();
    return { errors: {}, saved: previous.saved + 1 };
  }
  await db()
    .insert(reviews)
    .values({ ...input, ...newWithPhotos('review', data) });
  updateTag(shopTag);
  return redirect({ href: '/admin/reviews', locale: localeOf(data) });
}

export async function deleteReview(data: FormData) {
  await assertAdmin();
  const review = await reviewById(String(data.get('id') ?? ''));
  if (review) {
    await db().delete(reviews).where(eq(reviews.id, review.id));
    await Promise.all(review.photos.map(destroyPhoto));
    updateTag(shopTag);
  }
  return redirect({ href: '/admin/reviews', locale: localeOf(data) });
}
