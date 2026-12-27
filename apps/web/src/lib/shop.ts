import 'server-only';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { isLop } from '@/config/breeds';
import { site } from '@/config/site';
import { db } from '@/db';
import { guides, litters, pairs, rabbits, reviews } from '@/db/schema';
import type { Locale } from '@/i18n/routing';
import { breedName } from '@/lib/breed-name';
import { heldRabbits } from '@/lib/admin/orders';
import {
  ageFrom,
  ageInDays,
  currentPrice,
  pairPrices,
  pricesOf,
  todayIn,
} from '@/lib/rabbits';
import { slugify } from '@/lib/slug';

// Admin changes call updateTag(shopTag), so the shop shows them at once.
export const shopTag = 'shop';

// Urdu text falls back to English when the owner left it empty.
const pick = (locale: Locale, en: string, ur: string) =>
  locale === 'ur' && ur ? ur : en;

// A litter has no name, so its page address ends in the start of its id.
export const litterCode = (id: string) => id.slice(0, 8);

// What the shop shows, in one language, with ages for today. Cached for an
// hour so ages move on by themselves, and cleared on every admin change.
export async function shopData(locale: Locale) {
  'use cache';
  cacheLife('hours');
  cacheTag(shopTag);

  const today = todayIn(site.timeZone);
  const [rabbitRows, pairRows, litterRows, held] = await Promise.all([
    db()
      .select()
      .from(rabbits)
      .where(inArray(rabbits.status, ['for_sale', 'reserved']))
      .orderBy(asc(rabbits.birthDate)),
    db().select().from(pairs),
    db()
      .select()
      .from(litters)
      .where(eq(litters.visible, true))
      .orderBy(asc(litters.readyDate)),
    heldRabbits(),
  ]);

  // Parents' names, which buyers ask for. Also of rabbits not for sale.
  const parentIds = [...rabbitRows, ...litterRows]
    .flatMap((rabbit) => [rabbit.fatherId, rabbit.motherId])
    .filter((id): id is string => id !== null);
  const parentNames = new Map(
    parentIds.length > 0
      ? (
          await db()
            .select({ id: rabbits.id, name: rabbits.name })
            .from(rabbits)
            .where(inArray(rabbits.id, parentIds))
        ).map((parent) => [parent.id, parent.name])
      : [],
  );

  const parentsOf = (row: {
    fatherId: string | null;
    motherId: string | null;
  }) =>
    [row.fatherId, row.motherId].flatMap((id) =>
      id ? (parentNames.get(id) ?? []) : [],
    );

  // How many a visitor can still have: those here, less those held.
  const left = (rabbit: (typeof rabbitRows)[number]) =>
    rabbit.status === 'for_sale'
      ? Math.max(0, rabbit.quantity - (held.get(rabbit.id) ?? 0))
      : 0;

  const rabbitList = rabbitRows.map((rabbit) => ({
    id: rabbit.id,
    slug: rabbit.slug,
    name: rabbit.name,
    breed: rabbit.breed,
    breedName: breedName(locale, rabbit.breed),
    sex: rabbit.sex,
    status: left(rabbit) > 0 ? ('for_sale' as const) : ('reserved' as const),
    left: left(rabbit),
    pairOnly: rabbit.pairOnly,
    birthDate: rabbit.birthDate,
    // A listed rabbit always has a price (the admin form asks for one).
    ...pricesOf(rabbit),
    coat: rabbit.coat,
    lop: isLop(rabbit.breed),
    photos: rabbit.photos,
    color: pick(locale, rabbit.colorEn, rabbit.colorUr),
    about: pick(locale, rabbit.aboutEn, rabbit.aboutUr),
    parents: parentsOf(rabbit),
    // Only what is true: nothing is said about the rest.
    health: (['vaccinated', 'dewormed', 'litterTrained'] as const).filter(
      (fact) => rabbit[fact],
    ),
    age: ageFrom(rabbit.birthDate, today),
    // For sorting.
    ageDays: ageInDays(rabbit.birthDate, today),
  }));

  // Only rabbits still for sale can be picked, alone or in a pair.
  const forSale = rabbitList.filter((rabbit) => rabbit.status === 'for_sale');

  // A pair shows only while both rabbits are for sale (AGENTS.md, "Prices").
  const pairList = pairRows.flatMap((pair) => {
    const male = forSale.find((rabbit) => rabbit.id === pair.maleId);
    const female = forSale.find((rabbit) => rabbit.id === pair.femaleId);
    if (!male || !female) return [];
    const prices = pairPrices(pair.price, male, female);
    return [
      {
        id: pair.id,
        slug: pair.slug,
        maleId: pair.maleId,
        femaleId: pair.femaleId,
        ...prices,
        // Whether the two can also be bought one by one, to compare with.
        separately: prices.hasOwnPrice && !male.pairOnly && !female.pairOnly,
        photos: pair.photos,
        about: pick(locale, pair.aboutEn, pair.aboutUr),
        male,
        female,
        // Put together by a visitor or the owner (customPair).
        custom: false,
      },
    ];
  });

  // Litters on the way. "Ready in" counts down to the ready date; at zero
  // the litter shows as ready now.
  const upcoming = litterRows.map((litter) => ({
    id: litter.id,
    slug: `${slugify(litter.breed)}-${litterCode(litter.id)}`,
    parents: parentsOf(litter),
    breed: litter.breed,
    breedName: breedName(locale, litter.breed),
    birthDate: litter.birthDate,
    readyDate: litter.readyDate,
    count: litter.count,
    males: litter.males,
    females: litter.females,
    coat: litter.coat,
    lop: isLop(litter.breed),
    photos: litter.photos,
    note: pick(locale, litter.noteEn, litter.noteUr),
    age: ageFrom(litter.birthDate, today),
    readyIn: ageFrom(today, litter.readyDate),
    readyNow: litter.readyDate <= today,
  }));

  return {
    rabbits: rabbitList,
    forSale,
    pairs: pairList,
    upcoming,
    guides: await guidesIn(locale),
  };
}

// The pair behind a customPairSlug address, or null when one of the two is not free.
// When the two are a ready-made pair it is that one, for its better price.
export function customPair(data: ShopData, slug: string): ShopPair | null {
  const [boy, girl, ...rest] = slug.split('--');
  const male = data.forSale.find((r) => r.slug === boy && r.sex === 'male');
  const female = data.forSale.find(
    (r) => r.slug === girl && r.sex === 'female',
  );
  if (!male || !female || rest.length > 0) return null;
  const ready = data.pairs.find(
    (pair) => pair.maleId === male.id && pair.femaleId === female.id,
  );
  if (ready) return ready;
  return {
    id: slug,
    slug,
    maleId: male.id,
    femaleId: female.id,
    ...pairPrices(null, male, female),
    separately: false,
    photos: [],
    about: '',
    male,
    female,
    custom: true,
  };
}

// Published care guides in one language, in the owner's order.
export async function guidesIn(locale: Locale) {
  'use cache';
  cacheLife('hours');
  cacheTag(shopTag);

  const rows = await db()
    .select()
    .from(guides)
    .where(eq(guides.published, true))
    .orderBy(asc(guides.position), asc(guides.createdAt));

  return rows.map((guide) => ({
    id: guide.id,
    slug: guide.slug,
    title: pick(locale, guide.titleEn, guide.titleUr),
    summary: pick(locale, guide.summaryEn, guide.summaryUr),
    minutes: guide.minutes,
    videoId: guide.videoId,
    video: guide.videoId !== null || guide.photos.some((photo) => photo.video),
    photos: guide.photos.map(({ nameEn = '', nameUr = '', ...photo }) => ({
      ...photo,
      name: pick(locale, nameEn, nameUr),
    })),
    sections: guide.sections.map((section) => ({
      heading: pick(locale, section.headingEn, section.headingUr),
      text: pick(locale, section.textEn, section.textUr),
    })),
  }));
}

// A rabbit that found a home, for links shared before. Null when there is
// none at this address.
export async function soldRabbit(slug: string) {
  'use cache';
  cacheLife('hours');
  cacheTag(shopTag);

  const [row] = await db()
    .select()
    .from(rabbits)
    .where(and(eq(rabbits.slug, slug), eq(rabbits.status, 'sold')));
  if (!row) return null;
  return {
    name: row.name,
    breed: row.breed,
    sex: row.sex,
    coat: row.coat,
    lop: isLop(row.breed),
    photos: row.photos,
    price: row.soldPrice ?? currentPrice(row),
  };
}

// The newest published reviews, in one language.
export async function shopReviews(locale: Locale) {
  'use cache';
  cacheLife('hours');
  cacheTag(shopTag);

  const rows = await db()
    .select()
    .from(reviews)
    .where(eq(reviews.published, true))
    .orderBy(desc(reviews.createdAt))
    .limit(6);
  return rows.map((review) => ({
    id: review.id,
    name: review.name,
    city: review.city,
    stars: review.stars,
    text: pick(locale, review.textEn, review.textUr),
    photo: review.photos.at(0) ?? null,
  }));
}

// Page addresses to build ahead of time. Never empty: the build needs at
// least one, and an unknown address shows "not found" anyway.
export async function shopSlugs(kind: 'rabbit' | 'pair' | 'litter' | 'guide') {
  const data = await shopData('en');
  const list =
    kind === 'rabbit'
      ? data.rabbits.map((rabbit) => rabbit.slug)
      : kind === 'pair'
        ? data.pairs.map((pair) => pair.slug)
        : kind === 'litter'
          ? data.upcoming.map((litter) => litter.slug)
          : data.guides.map((guide) => guide.slug);
  return (list.length > 0 ? list : ['none']).map((slug) => ({ slug }));
}

export type SoldRabbit = NonNullable<Awaited<ReturnType<typeof soldRabbit>>>;
export type ShopReview = Awaited<ReturnType<typeof shopReviews>>[number];
export type ShopData = Awaited<ReturnType<typeof shopData>>;
export type ShopRabbit = ShopData['rabbits'][number];
export type ShopPair = ShopData['pairs'][number];
export type ShopUpcoming = ShopData['upcoming'][number];
export type ShopGuide = ShopData['guides'][number];
