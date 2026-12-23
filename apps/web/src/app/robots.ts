import type { MetadataRoute } from 'next';
import { env } from '@/config/env';

// Search engines may read the shop, never the admin or the API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/ur/admin', '/api/'],
    },
    sitemap: `${env.NEXT_PUBLIC_SITE_URL}/sitemap.xml`,
  };
}
