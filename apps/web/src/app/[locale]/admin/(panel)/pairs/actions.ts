'use server';

import { and, eq, ne } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { pairs } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { pairById, pairChoices, pairName } from '@/lib/admin/pairs';
import { newWithPhotos } from '@/lib/admin/photos';
import { assertAdmin } from '@/lib/auth';
import { destroyPhoto } from '@/lib/cloudinary';
import { customPairPrice } from '@/lib/rabbits';
import { shopTag } from '@/lib/shop';
import { slugFor, slugify, uniqueSlug } from '@/lib/slug';

type PairError = 'boy' | 'girl' | 'price' | 'exists';
export type PairFormState = {
  errors: Partial<Record<'boy' | 'girl' | 'price', PairError>>;
  saved: number;
};

const localeOf = (data: FormData): Locale => {
  const value = String(data.get('locale'));
  return routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
};

// Adds a pair (no id) or saves changes to one (with id).
export async function savePair(
  previous: PairFormState,
  data: FormData,
): Promise<PairFormState> {
  await assertAdmin();
  const text = (key: string, max = 120) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const id = text('id');
  const existing = id ? await pairById(id) : null;
  if (id && !existing) return previous;

  const choices = await pairChoices(
    existing ? [existing.maleId, existing.femaleId] : [],
  );
  const male = choices.find(
    (rabbit) => rabbit.id === text('boy') && rabbit.sex === 'male',
  );
  const female = choices.find(
    (rabbit) => rabbit.id === text('girl') && rabbit.sex === 'female',
  );
  // Empty: the pair costs its two prices added.
  const price = text('price') ? Math.round(Number(text('price'))) : null;

  const errors: PairFormState['errors'] = {};
  if (!male) errors.boy = 'boy';
  if (!female) errors.girl = 'girl';
  // A price of its own is lower than the two bought one by one.
  if (
    price !== null &&
    (!(price > 0) || (male && female && price >= customPairPrice(male, female)))
  )
    errors.price = 'price';
  if (male && female) {
    const [twin] = await db()
      .select({ id: pairs.id })
      .from(pairs)
      .where(
        and(
          eq(pairs.maleId, male.id),
          eq(pairs.femaleId, female.id),
          ...(id ? [ne(pairs.id, id)] : []),
        ),
      );
    if (twin) errors.boy = 'exists';
  }
  if (!male || !female || Object.keys(errors).length > 0) {
    return { ...previous, errors };
  }

  const input = {
    maleId: male.id,
    femaleId: female.id,
    price,
    aboutEn: text('aboutEn', 600),
    aboutUr: text('aboutUr', 600),
  };

  const taken = new Set(
    (await db().select({ slug: pairs.slug }).from(pairs)).map(
      (row) => row.slug,
    ),
  );
  if (existing) {
    const slug = slugFor(pairName(male, female), existing.slug, taken);
    await db()
      .update(pairs)
      .set({ ...input, slug })
      .where(eq(pairs.id, existing.id));
    updateTag(shopTag);
    refresh();
    return { errors: {}, saved: previous.saved + 1 };
  }

  await db()
    .insert(pairs)
    .values({
      ...input,
      ...newWithPhotos('pair', data),
      slug: uniqueSlug(slugify(pairName(male, female)), taken),
    });
  updateTag(shopTag);
  return redirect({ href: '/admin/pairs', locale: localeOf(data) });
}

// Removes a pair and its photos. The two rabbits stay.
export async function deletePair(data: FormData) {
  await assertAdmin();
  const pair = await pairById(String(data.get('id') ?? ''));
  if (pair) {
    await db().delete(pairs).where(eq(pairs.id, pair.id));
    await Promise.all(pair.photos.map(destroyPhoto));
    updateTag(shopTag);
  }
  return redirect({ href: '/admin/pairs', locale: localeOf(data) });
}
