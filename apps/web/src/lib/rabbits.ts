// Rabbit rules from the root AGENTS.md ("Product rules"), as plain functions.

export type AgeUnit = 'day' | 'week' | 'month' | 'year';
export type Age = { unit: AgeUnit; value: number };

const dayMs = 24 * 60 * 60 * 1000;

// Today's date ("2026-12-14") in the shop's time zone, not the server's.
export function todayIn(timeZone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone }).format(now);
}

// Whole days from the birth date to today (both "YYYY-MM-DD").
export function ageInDays(birthDate: string, today: string): number {
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  return Math.max(
    0,
    Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(by, bm - 1, bd)) / dayMs),
  );
}

// Age from the birth date, in the unit people use for it: days for a new
// litter, weeks for babies, months for young rabbits, years after two.
export function ageFrom(birthDate: string, today: string): Age {
  const [by, bm, bd] = birthDate.split('-').map(Number);
  const [ty, tm, td] = today.split('-').map(Number);
  const days = ageInDays(birthDate, today);
  if (days < 14) return { unit: 'day', value: days };
  if (days < 91) return { unit: 'week', value: Math.floor(days / 7) };

  const months = (ty - by) * 12 + (tm - bm) - (td < bd ? 1 : 0);
  if (months < 24) return { unit: 'month', value: months };
  return { unit: 'year', value: Math.floor(months / 12) };
}

// What a rabbit costs now: its sale price while it has one.
export function currentPrice(rabbit: {
  price: number | null;
  salePrice: number | null;
}) {
  return rabbit.salePrice ?? rabbit.price ?? 0;
}

// A rabbit's price now, and its normal price while that one is lower.
type Priced = { price: number; regularPrice: number | null };

export const pricesOf = (rabbit: {
  price: number | null;
  salePrice: number | null;
}): Priced => ({
  price: currentPrice(rabbit),
  regularPrice: rabbit.salePrice === null ? null : rabbit.price,
});

type Stock = {
  status: 'pet' | 'for_sale' | 'reserved' | 'sold';
  quantity: number;
};

// How many are still here. A sold rabbit is gone, whatever its number says.
export const stockOf = (rabbit: Stock) =>
  rabbit.status === 'sold' ? 0 : rabbit.quantity;

// A rabbit's number and status after an order moves. `held` is how many
// confirmed orders hold before the move; `change` is what the move does.
export function moveStock(
  rabbit: Stock,
  held: number,
  change: { stock: number; held: number },
): Stock {
  const before = stockOf(rabbit);
  const quantity = Math.max(0, before + change.stock);
  const free = quantity - held - change.held;
  if (quantity === 0) return { quantity, status: 'sold' };
  if (rabbit.status === 'pet') return { quantity, status: 'pet' };
  if (free <= 0) return { quantity, status: 'reserved' };
  // One the owner reserved by hand stays so, until an order gives some back.
  if (rabbit.status === 'reserved' && free <= before - held)
    return { quantity, status: 'reserved' };
  return { quantity, status: 'for_sale' };
}

// A custom pair costs the two single prices added together.
export function customPairPrice(a: { price: number }, b: { price: number }) {
  return a.price + b.price;
}

// What a pair costs, and the price crossed out beside it. With its own price
// it is compared with buying the two one by one. Without one (or when a sale
// made the two cheaper) it is their prices added, against their normal prices.
export function pairPrices(
  own: number | null,
  male: Priced,
  female: Priced,
): { price: number; before: number; saving: number; hasOwnPrice: boolean } {
  const now = customPairPrice(male, female);
  const hasOwnPrice = own !== null && own < now;
  const price = hasOwnPrice ? own : now;
  const before = hasOwnPrice
    ? now
    : (male.regularPrice ?? male.price) + (female.regularPrice ?? female.price);
  return { price, before, saving: before - price, hasOwnPrice };
}

// A rabbit is a boy or a girl.
export type Sex = 'male' | 'female';

type Family = { id: string; motherId: string | null; fatherId: string | null };

// Whether two rabbits are close family: parent and child, or brother and
// sister (full or half). Such a pair should not have babies together.
export function areRelated(a: Family, b: Family) {
  const parentOf = (parent: Family, child: Family) =>
    child.motherId === parent.id || child.fatherId === parent.id;
  const shared = (one: string | null, other: string | null) =>
    one !== null && one === other;
  return (
    parentOf(a, b) ||
    parentOf(b, a) ||
    shared(a.motherId, b.motherId) ||
    shared(a.fatherId, b.fatherId)
  );
}

// Splits one paid price over the rabbits it bought, by their own prices, so
// sales add up to exactly what was paid.
export function splitPrice(total: number, prices: number[]): number[] {
  const sum = prices.reduce((all, price) => all + price, 0);
  let left = total;
  return prices.map((price, index) => {
    const part =
      index === prices.length - 1
        ? left
        : Math.round(sum > 0 ? (total * price) / sum : total / prices.length);
    left -= part;
    return part;
  });
}

// The address of any boy and girl as a pair. Names never hold two dashes in a
// row (slugify), so the two can be told apart again.
export const customPairSlug = (boy: { slug: string }, girl: { slug: string }) =>
  `${boy.slug}--${girl.slug}`;
