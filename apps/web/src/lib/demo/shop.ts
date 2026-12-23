import { cacheLife } from 'next/cache';
import { site } from '@/config/site';
import type { Locale } from '@/i18n/routing';
import {
  ageFrom,
  ageInDays,
  customPairPrice,
  pairSaving,
  todayIn,
} from '@/lib/rabbits';
import { guidesIn } from './guides';
import { demoPairs, demoRabbits, demoUpcoming } from './rabbits';

// The shop's rabbits, pairs and guides in one language, with ages worked out
// for today. Cached for an hour, so ages move on by themselves without any
// work per visit. Replaced by database queries in roadmap step 2.
export async function shopData(locale: Locale) {
  'use cache';
  cacheLife('hours');

  const today = todayIn(site.timeZone);

  const rabbits = demoRabbits.map((rabbit) => ({
    id: rabbit.id,
    slug: rabbit.slug,
    name: rabbit.name,
    breed: rabbit.breed,
    sex: rabbit.sex,
    birthDate: rabbit.birthDate,
    price: rabbit.price,
    coat: rabbit.coat,
    lop: rabbit.lop,
    photos: rabbit.photos,
    color: rabbit.color[locale],
    about: rabbit.about[locale],
    age: ageFrom(rabbit.birthDate, today),
    // For age filters and sorting.
    ageDays: ageInDays(rabbit.birthDate, today),
  }));

  const find = (id: string) => {
    const rabbit = rabbits.find((r) => r.id === id);
    if (!rabbit) throw new Error(`Unknown demo rabbit ${id}`);
    return rabbit;
  };

  const pairs = demoPairs.map((pair) => {
    const male = find(pair.maleId);
    const female = find(pair.femaleId);
    return {
      ...pair,
      about: pair.about[locale],
      male,
      female,
      separately: customPairPrice(male, female),
      saving: pairSaving(pair.price, male, female),
    };
  });

  const guides = guidesIn(locale);

  // Litters on the way, soonest ready first. "Ready in" counts down to the
  // ready date; at zero the litter shows as ready now.
  const upcoming = demoUpcoming
    .map((litter) => ({
      ...litter,
      note: litter.note[locale],
      age: ageFrom(litter.birthDate, today),
      readyIn: ageFrom(today, litter.readyDate),
      readyNow: litter.readyDate <= today,
    }))
    .toSorted((a, b) => a.readyDate.localeCompare(b.readyDate));

  return { rabbits, pairs, guides, upcoming };
}

export type ShopData = Awaited<ReturnType<typeof shopData>>;
export type ShopRabbit = ShopData['rabbits'][number];
export type ShopPair = ShopData['pairs'][number];
export type ShopUpcoming = ShopData['upcoming'][number];
