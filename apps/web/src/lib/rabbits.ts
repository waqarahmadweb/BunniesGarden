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

// A custom pair costs the two single prices added together.
export function customPairPrice(a: { price: number }, b: { price: number }) {
  return a.price + b.price;
}

// What a ready-made pair saves against picking the same two one by one.
export function pairSaving(
  pairPrice: number,
  male: { price: number },
  female: { price: number },
) {
  return Math.max(0, customPairPrice(male, female) - pairPrice);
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
