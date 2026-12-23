import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

// Picks the language from the URL, the cookie or the browser, and redirects.
export default createMiddleware(routing);

export const config = {
  // Everything except /api/ routes, Next.js internals and files with a dot.
  matcher: '/((?!api/|_next|_vercel|.*\\..*).*)',
};
