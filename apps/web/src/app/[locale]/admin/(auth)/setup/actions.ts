'use server';

import { APIError } from 'better-auth/api';
import { headers } from 'next/headers';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { auth, hasOwner } from '@/lib/auth';

type SetupError = 'name' | 'email' | 'password' | 'notAllowed' | 'exists';
export type SetupState = {
  errors: Partial<Record<'name' | 'email' | 'password' | 'form', SetupError>>;
};

// Creates the one owner account. The auth hook also refuses any email other
// than ADMIN_EMAIL, and any account after the first.
export async function createOwner(
  _previous: SetupState,
  data: FormData,
): Promise<SetupState> {
  const value = String(data.get('locale'));
  const locale: Locale = routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(data.get('password') ?? '');

  const errors: SetupState['errors'] = {};
  if (name.length < 2) errors.name = 'name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'email';
  if (password.length < 6) errors.password = 'password';
  if (Object.keys(errors).length > 0) return { errors };

  if (await hasOwner()) return { errors: { form: 'exists' } };

  try {
    await auth().api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
  } catch (error) {
    if (error instanceof APIError) return { errors: { form: 'notAllowed' } };
    throw error;
  }
  return redirect({ href: '/admin/overview', locale });
}
