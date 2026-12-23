import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

// Basic hardening on every response. A Content Security Policy comes later,
// once the outside hosts (YouTube, Cloudinary) are in use.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Photos live on Cloudinary, which also resizes them (src/lib/image-loader.ts).
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
