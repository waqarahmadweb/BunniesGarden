import type { formats } from '@/i18n/formats';
import type { Locale } from '@/i18n/routing';
import type messages from '@/messages/en.json';

// Type-checks translation keys and format names against en.json, so a typo or
// a missing key fails typecheck instead of showing a raw key to visitors.
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
    Formats: typeof formats;
  }
}
