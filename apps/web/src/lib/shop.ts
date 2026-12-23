import 'server-only';
import { asc, eq, inArray } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { isLop } from '@/config/breeds';
import { site } from '@/config/site';
import { db } from '@/db';
import { guides, litters, pairs, rabbits } from '@/db/schema';
import type { Locale } from '@/i18n/routing';
import {
  ageFrom,
  ageInDays,
  customPairPrice,
  pairSaving,
  todayIn,
} from '@/lib/rabbits';

// Admin changes call updateTag(shopTag), so the shop shows them at once.
export const shopTag = 'shop';

// Urdu text falls back to English when the owner left it empty.
const pick = (locale: Locale, en: string, ur: string) =>
  locale === 'ur' && ur ? ur : en;

// What the shop shows, in one language, with ages for today. Cached for an
// hour so ages move on by themselves, and cleared on every admin change.
export async function shopData(locale: Locale) {
  'use cache';
  cacheLife('hours');
  cacheTag(shopTag);

  const today = todayIn(site.timeZone);
  const [rabbitRows, pairRows, litterRows] = await Promise.all([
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
  ]);

  // Parents' names, which buyers ask for. Also of rabbits not for sale.
  const parentIds = rabbitRows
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

  const rabbitList = rabbitRows.map((rabbit) => ({
    id: rabbit.id,
    slug: rabbit.slug,
    name: rabbit.name,
    breed: rabbit.breed,
    sex: rabbit.sex,
    status: rabbit.status,
    birthDate: rabbit.birthDate,
    // A listed rabbit always has a price (the admin form asks for one).
    price: rabbit.price ?? 0,
    coat: rabbit.coat,
    lop: isLop(rabbit.breed),
    photos: rabbit.photos,
    color: pick(locale, rabbit.colorEn, rabbit.colorUr),
    about: pick(locale, rabbit.aboutEn, rabbit.aboutUr),
    parents: [rabbit.fatherId, rabbit.motherId].flatMap((id) =>
      id ? (parentNames.get(id) ?? []) : [],
    ),
    age: ageFrom(rabbit.birthDate, today),
    // For age filters and sorting.
    ageDays: ageInDays(rabbit.birthDate, today),
  }));

  // Only rabbits still for sale can be picked, alone or in a pair.
  const forSale = rabbitList.filter((rabbit) => rabbit.status === 'for_sale');

  // A pair shows only while both rabbits are for sale (AGENTS.md, "Prices").
  const pairList = pairRows.flatMap((pair) => {
    const male = forSale.find((rabbit) => rabbit.id === pair.maleId);
    const female = forSale.find((rabbit) => rabbit.id === pair.femaleId);
    if (!male || !female) return [];
    return [
      {
        id: pair.id,
        slug: pair.slug,
        maleId: pair.maleId,
        femaleId: pair.femaleId,
        price: pair.price,
        photos: pair.photos,
        about: pick(locale, pair.aboutEn, pair.aboutUr),
        male,
        female,
        separately: customPairPrice(male, female),
        saving: pairSaving(pair.price, male, female),
      },
    ];
  });

  // Litters on the way. "Ready in" counts down to the ready date; at zero
  // the litter shows as ready now.
  const upcoming = litterRows.map((litter) => ({
    id: litter.id,
    breed: litter.breed,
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
    video: guide.hasVideo,
    sections: guide.sections.map((section) => ({
      heading: pick(locale, section.headingEn, section.headingUr),
      text: pick(locale, section.textEn, section.textUr),
    })),
  }));
}

// Page addresses to build ahead of time. Never empty: the build needs at
// least one, and an unknown address shows "not found" anyway.
export async function shopSlugs(kind: 'rabbit' | 'pair' | 'guide') {
  const data = await shopData('en');
  const list =
    kind === 'rabbit'
      ? data.rabbits.map((rabbit) => rabbit.slug)
      : kind === 'pair'
        ? data.pairs.map((pair) => pair.slug)
        : data.guides.map((guide) => guide.slug);
  return (list.length > 0 ? list : ['none']).map((slug) => ({ slug }));
}

export type ShopData = Awaited<ReturnType<typeof shopData>>;
export type ShopRabbit = ShopData['rabbits'][number];
export type ShopPair = ShopData['pairs'][number];
export type ShopUpcoming = ShopData['upcoming'][number];
export type ShopGuide = ShopData['guides'][number];
