import 'server-only';
import { asc, eq, inArray } from 'drizzle-orm';
import { db } from '@/db';
import { pairs, rabbits } from '@/db/schema';
import { pricesOf } from '@/lib/rabbits';

const isId = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

// Every ready-made pair with its two rabbits.
export async function allPairs() {
  const [pairRows, rabbitRows] = await Promise.all([
    db().select().from(pairs).orderBy(asc(pairs.createdAt)),
    db().select().from(rabbits),
  ]);
  const byId = new Map(rabbitRows.map((rabbit) => [rabbit.id, rabbit]));
  return pairRows.flatMap((pair) => {
    const male = byId.get(pair.maleId);
    const female = byId.get(pair.femaleId);
    return male && female ? [{ ...pair, male, female }] : [];
  });
}

export async function pairById(id: string) {
  if (!isId(id)) return null;
  const [found] = await db().select().from(pairs).where(eq(pairs.id, id));
  return found ?? null;
}

// Rabbits a pair can hold: those for sale or reserved, plus the pair's own
// two (which may since have been sold).
export async function pairChoices(keep: string[] = []) {
  const rows = await db()
    .select({
      id: rabbits.id,
      name: rabbits.name,
      sex: rabbits.sex,
      price: rabbits.price,
      salePrice: rabbits.salePrice,
      status: rabbits.status,
      motherId: rabbits.motherId,
      fatherId: rabbits.fatherId,
    })
    .from(rabbits)
    .where(inArray(rabbits.status, ['for_sale', 'reserved']))
    .orderBy(asc(rabbits.name));
  const extra =
    keep.length > 0
      ? (
          await db()
            .select({
              id: rabbits.id,
              name: rabbits.name,
              sex: rabbits.sex,
              price: rabbits.price,
              salePrice: rabbits.salePrice,
              status: rabbits.status,
              motherId: rabbits.motherId,
              fatherId: rabbits.fatherId,
            })
            .from(rabbits)
            .where(inArray(rabbits.id, keep))
        ).filter((rabbit) => !rows.some((row) => row.id === rabbit.id))
      : [];
  return [...rows, ...extra].map((rabbit) => ({
    ...rabbit,
    ...pricesOf(rabbit),
  }));
}

export type AdminPair = Awaited<ReturnType<typeof allPairs>>[number];
export type PairChoice = Awaited<ReturnType<typeof pairChoices>>[number];
