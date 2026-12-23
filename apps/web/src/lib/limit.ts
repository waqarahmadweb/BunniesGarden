import 'server-only';
import { and, eq, gte, lt, sql } from 'drizzle-orm';
import { db } from '@/db';
import { loginAttempts } from '@/db/schema';

// The visitor's address. Vercel sets this header itself, so it can't be faked.
const visitorIp = (requestHeaders: Headers) =>
  requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
  requestHeaders.get('x-real-ip') ||
  'unknown';

// At most `max` tries of one kind per visitor address. The count starts again
// `minutes` after the first try.
function limit(name: string, max: number, minutes: number) {
  const windowStart = sql`now() - make_interval(mins => ${minutes})`;
  return {
    keyFor: (requestHeaders: Headers) => `${name}:${visitorIp(requestHeaders)}`,

    async isOver(key: string) {
      const [row] = await db()
        .select({ key: loginAttempts.key })
        .from(loginAttempts)
        .where(
          and(
            eq(loginAttempts.key, key),
            gte(loginAttempts.count, max),
            gte(loginAttempts.firstAt, windowStart),
          ),
        );
      return Boolean(row);
    },

    async count(key: string) {
      const expired = sql`${loginAttempts.firstAt} < ${windowStart}`;
      await db()
        .insert(loginAttempts)
        .values({ key, count: 1 })
        .onConflictDoUpdate({
          target: loginAttempts.key,
          set: {
            count: sql`case when ${expired} then 1 else ${loginAttempts.count} + 1 end`,
            firstAt: sql`case when ${expired} then now() else ${loginAttempts.firstAt} end`,
          },
        });
    },

    async clear(key: string) {
      await db().delete(loginAttempts).where(eq(loginAttempts.key, key));
    },
  };
}

// Five wrong passwords lock that address out for 15 minutes.
export const signInLimit = limit('sign-in', 5, 15);
// Phones on one mobile network often share an address, so this is generous.
// Past it, buyers can still send their order on WhatsApp.
export const orderLimit = limit('order', 10, 60);

// The same for "tell me when you have this breed".
export const alertLimit = limit('alert', 10, 60);

// Addresses are personal: forget them a day after they were last needed.
export const forgetOldTries = () =>
  db()
    .delete(loginAttempts)
    .where(lt(loginAttempts.firstAt, sql`now() - interval '1 day'`));
