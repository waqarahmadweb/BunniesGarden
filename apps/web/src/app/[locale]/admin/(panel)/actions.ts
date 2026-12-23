'use server';

import { headers } from 'next/headers';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { auth } from '@/lib/auth';

export async function signOut(data: FormData) {
  const value = String(data.get('locale'));
  const locale: Locale = routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
  await auth().api.signOut({ headers: await headers() });
  return redirect({ href: '/admin/login', locale });
}
