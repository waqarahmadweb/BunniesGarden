import 'server-only';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { APIError } from 'better-auth/api';
import { nextCookies } from 'better-auth/next-js';
import { count } from 'drizzle-orm';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { getLocale } from 'next-intl/server';
import { env } from '@/config/env';
import { serverEnv } from '@/config/server-env';
import { db } from '@/db';
import { account, session, user, verification } from '@/db/schema';
import { redirect } from '@/i18n/navigation';

function create() {
  return betterAuth({
    baseURL: env.NEXT_PUBLIC_SITE_URL,
    secret: serverEnv.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db(), {
      provider: 'pg',
      schema: { user, session, account, verification },
    }),
    emailAndPassword: { enabled: true, minPasswordLength: 6 },
    // The owner stays signed in for 60 days.
    session: { expiresIn: 60 * 24 * 60 * 60 },
    // Sign-in, setup and password changes run only through our Server
    // Actions, which limit wrong tries. The public endpoints would skip that
    // limit, so they're off.
    disabledPaths: ['/sign-in/email', '/sign-up/email', '/change-password'],
    // Owner only: one account, and only for the email in ADMIN_EMAIL. Checked
    // here so the public sign-up endpoint can't make a second account.
    databaseHooks: {
      user: {
        create: {
          before: async (newUser) => {
            const [{ total }] = await db()
              .select({ total: count() })
              .from(user);
            if (
              total > 0 ||
              newUser.email.toLowerCase() !== serverEnv.ADMIN_EMAIL
            ) {
              throw new APIError('FORBIDDEN', { message: 'not_allowed' });
            }
            return { data: newUser };
          },
        },
      },
    },
    telemetry: { enabled: false },
    // Lets Server Actions set the sign-in cookie. Must stay last.
    plugins: [nextCookies()],
  });
}

let instance: ReturnType<typeof create> | undefined;

// Better Auth, set up on first use so pages that never sign in still build
// without the secrets.
export function auth() {
  instance ??= create();
  return instance;
}

// Whether the owner account exists yet (the setup page shows until it does).
export async function hasOwner() {
  // Asked on each visit, never while the site is built: the build has no
  // database, and the answer changes once the owner signs up.
  await connection();
  const [{ total }] = await db().select({ total: count() }).from(user);
  return total > 0;
}

// The signed-in owner, or a redirect to the sign-in page. Every admin page and
// admin Server Action starts with this; hiding a button is not a guard.
export async function requireAdmin() {
  // For real visits only. Next.js also prepares pages ahead of time, and the
  // sign-in and the due dates need the real clock.
  await connection();
  // Read the request first: it waits for a visitor, so the build never
  // sets up sign-in (it has no secrets).
  const requestHeaders = await headers();
  const current = await auth().api.getSession({ headers: requestHeaders });
  if (!current) {
    return redirect({ href: '/admin/login', locale: await getLocale() });
  }
  return current;
}

// For Server Actions: stop at once when nobody is signed in. Actions can't
// redirect by language, and the page around them already sends visitors to
// sign in, so a plain error is enough here.
export async function assertAdmin() {
  // Read the request first: it waits for a visitor, so the build never
  // sets up sign-in (it has no secrets).
  const requestHeaders = await headers();
  const current = await auth().api.getSession({ headers: requestHeaders });
  if (!current) throw new Error('Not signed in');
  return current;
}
