import type { MetadataRoute } from 'next';
import { env } from '@/config/env';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { shopData } from '@/lib/shop';

// Every public page in both languages, so search engines find each rabbit.
// The shop data is cached and cleared on admin changes, like the pages.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const data = await shopData('en');
  const paths = [
    '/',
    '/rabbits',
    '/pairs',
    '/coming-soon',
    '/order',
    '/guides',
    '/about',
    '/contact',
    '/privacy',
    ...data.rabbits.map((rabbit) => `/rabbits/${rabbit.slug}`),
    ...data.pairs.map((pair) => `/pairs/${pair.slug}`),
    ...data.upcoming.map((litter) => `/coming-soon/${litter.slug}`),
    ...data.guides.map((guide) => `/guides/${guide.slug}`),
  ];

  const url = (href: string, locale: (typeof routing.locales)[number]) =>
    env.NEXT_PUBLIC_SITE_URL + getPathname({ href, locale });

  return paths.map((href) => ({
    url: url(href, routing.defaultLocale),
    alternates: {
      languages: Object.fromEntries(
        routing.locales.map((locale) => [locale, url(href, locale)]),
      ),
    },
  }));
}
