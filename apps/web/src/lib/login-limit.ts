import 'server-only';
import { and, eq, gte, sql } from 'drizzle-orm';
import { db } from '@/db';
import { loginAttempts } from '@/db/schema';

// Five wrong passwords lock that address out for 15 minutes.
const maxTries = 5;
const lockMinutes = 15;
const windowStart = sql`now() - make_interval(mins => ${lockMinutes})`;

// The visitor's address. Vercel sets this header itself, so it can't be faked.
export function visitorKey(requestHeaders: Headers) {
  const ip =
    requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    requestHeaders.get('x-real-ip') ||
    'unknown';
  return `sign-in:${ip}`;
}

export async function isLocked(key: string) {
  const [row] = await db()
    .select({ key: loginAttempts.key })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.key, key),
        gte(loginAttempts.count, maxTries),
        gte(loginAttempts.firstAt, windowStart),
      ),
    );
  return Boolean(row);
}

// Counts a wrong try. An old run of tries starts again from one.
export async function countWrongTry(key: string) {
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
}

export async function clearTries(key: string) {
  await db().delete(loginAttempts).where(eq(loginAttempts.key, key));
}
