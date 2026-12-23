import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';

// The admin opens on the rabbits.
export default async function AdminHome() {
  return redirect({ href: '/admin/rabbits', locale: await getLocale() });
}
