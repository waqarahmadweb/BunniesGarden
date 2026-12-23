import { defineRouting } from 'next-intl/routing';

// Languages the site offers. Adding one: see "Adding a language" in AGENTS.md.
export const routing = defineRouting({
  locales: ['en', 'ur'],
  defaultLocale: 'en',
  // English stays at "/", Urdu gets a prefix ("/ur").
  localePrefix: 'as-needed',
});

export type Locale = (typeof routing.locales)[number];

// Layouts use logical classes (ms-, pe-, start-) so they flip by themselves.
export const localeDirection: Record<Locale, 'ltr' | 'rtl'> = {
  en: 'ltr',
  ur: 'rtl',
};
