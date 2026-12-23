'use server';

import { APIError } from 'better-auth/api';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';

export type LoginState = { error: 'required' | 'invalid' | null };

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

  try {
    await auth().api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
  } catch (error) {
    // Wrong email or password: one message for both, so neither is revealed.
    if (error instanceof APIError) return { error: 'invalid' };
    throw error;
  }
  return redirect({ href: '/admin/care', locale: localeOf(data) });
}
