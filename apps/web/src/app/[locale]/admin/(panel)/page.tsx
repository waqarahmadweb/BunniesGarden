import { getLocale } from 'next-intl/server';
import { redirect } from '@/i18n/navigation';

// The admin opens on the care list.
export default async function AdminHome() {
  return redirect({ href: '/admin/care', locale: await getLocale() });
}
