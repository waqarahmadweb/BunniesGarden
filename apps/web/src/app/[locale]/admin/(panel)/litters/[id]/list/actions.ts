'use server';

import { eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';
import { db } from '@/db';
import { litters, rabbits } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { litterById } from '@/lib/admin/litters';
import { assertAdmin } from '@/lib/auth';
import { shopTag } from '@/lib/shop';
import { slugify, uniqueSlug } from '@/lib/slug';

export type BabiesState = {
  // What is wrong with each baby, by its place in the list.
  errors: Record<number, 'name' | 'price' | 'color'>;
  saved: number;
};

// Adds the ticked babies of a litter as rabbits, all or none of them.
export async function listBabies(
  previous: BabiesState,
  data: FormData,
): Promise<BabiesState> {
  await assertAdmin();
  const text = (key: string, max: number) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const litter = await litterById(text('id', 40));
  if (!litter) return previous;
  const forSale = data.get('forSale') === 'on';

  const taken = new Set(
    (await db().select({ slug: rabbits.slug }).from(rabbits)).map(
      (row) => row.slug,
    ),
  );
  const errors: BabiesState['errors'] = {};
  const babies: (typeof rabbits.$inferInsert)[] = [];
  for (let index = 0; index < litter.count; index += 1) {
    if (data.get(`add-${index}`) !== 'on') continue;
    const name = text(`name-${index}`, 40);
    const price = Math.round(Number(text(`price-${index}`, 12)));
    const colorEn = text(`color-${index}-En`, 40);
    // The same rules as the rabbit form: the shop needs a price and colour.
    if (!name) errors[index] = 'name';
    else if (forSale && !(price > 0)) errors[index] = 'price';
    else if (forSale && !colorEn) errors[index] = 'color';
    const slug = uniqueSlug(slugify(name), taken);
    taken.add(slug);
    babies.push({
      slug,
      name,
      breed: litter.breed,
      sex: text(`sex-${index}`, 10) === 'female' ? 'female' : 'male',
      birthDate: litter.birthDate,
      price: price > 0 ? price : null,
      status: forSale ? 'for_sale' : 'pet',
      colorEn,
      colorUr: text(`color-${index}-Ur`, 40),
      coat: litter.coat,
      motherId: litter.motherId,
      fatherId: litter.fatherId,
    });
  }
  if (Object.keys(errors).length > 0 || babies.length === 0)
    return { ...previous, errors };

  await db().batch([
    db().insert(rabbits).values(babies),
    db()
      .update(litters)
      .set({ visible: data.get('hide') === 'on' ? false : litter.visible })
      .where(eq(litters.id, litter.id)),
  ]);
  updateTag(shopTag);
  const locale = text('locale', 5);
  return redirect({
    href: '/admin/rabbits',
    locale: routing.locales.includes(locale as Locale)
      ? (locale as Locale)
      : routing.defaultLocale,
  });
}
