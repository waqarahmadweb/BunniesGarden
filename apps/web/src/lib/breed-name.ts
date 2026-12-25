import 'server-only';
import type { Locale } from '@/i18n/routing';
import en from '@/messages/en.json';
import ur from '@/messages/ur.json';

const names: Record<Locale, Record<string, string>> = {
  en: en.Breeds,
  ur: ur.Breeds,
};

// A breed as visitors read it. One that isn't on the list keeps the name the
// owner gave it.
export const breedName = (locale: Locale, breed: string) =>
  names[locale][breed] ?? breed;
