import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locale as rootLocale } from 'next/root-params';
import { site } from '@/config/site';
import { formats } from './formats';
import { routing } from './routing';

export default getRequestConfig(async ({ locale: given }) => {
  // Server Actions can't read the URL's language, so they pass it in
  // (getTranslations({ locale })); pages read it from the URL.
  const locale = given ?? (await rootLocale());
  // The [locale] segment accepts any value, so unknown ones 404 here.
  if (!hasLocale(routing.locales, locale)) notFound();

  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
    timeZone: site.timeZone,
    formats,
  };
});
