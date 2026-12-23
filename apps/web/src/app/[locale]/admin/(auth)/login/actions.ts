'use server';

import { APIError } from 'better-auth/api';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { auth } from '@/lib/auth';
import { signInLimit } from '@/lib/limit';
import { headers } from 'next/headers';

export type LoginState = { error: 'required' | 'invalid' | 'locked' | null };

const localeOf = (data: FormData): Locale => {
  const value = String(data.get('locale'));
  return routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
};

export async function signIn(
  _previous: LoginState,
  data: FormData,
): Promise<LoginState> {
  const email = String(data.get('email') ?? '').trim();
  const password = String(data.get('password') ?? '');
  if (!email || !password) return { error: 'required' };

  const requestHeaders = await headers();
  const key = signInLimit.keyFor(requestHeaders);
  // Checked before the password, so a locked address learns nothing.
  if (await signInLimit.isOver(key)) return { error: 'locked' };

  try {
    await auth().api.signInEmail({
      body: { email, password },
      headers: requestHeaders,
    });
  } catch (error) {
    // Wrong email or password: one message for both, so neither is revealed.
    if (error instanceof APIError) {
      await signInLimit.count(key);
      return { error: 'invalid' };
    }
    throw error;
  }
  await signInLimit.clear(key);
  return redirect({ href: '/admin/overview', locale: localeOf(data) });
}
