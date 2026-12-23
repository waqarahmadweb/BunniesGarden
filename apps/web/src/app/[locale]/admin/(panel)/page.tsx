import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';

// The admin opens on the overview.
export default async function AdminHome() {
  return redirect({ href: '/admin/overview', locale: await getLocale() });
}
