import { env } from '@/config/env';
import { getPathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

// A wa.me link that opens a chat with the owner, with the message typed in.
// The number is digits with the country code (923001234567). `about` is the
// page the message is about: its address goes on a line of its own.
export function whatsappLink(
  number: string,
  message?: string,
  about?: { path: string; locale: Locale },
) {
  const base = `https://wa.me/${number}`;
  if (!message) return base;
  const text = about
    ? `${message}\n${env.NEXT_PUBLIC_SITE_URL}${getPathname({ href: about.path, locale: about.locale })}`
    : message;
  return `${base}?text=${encodeURIComponent(text)}`;
}

// The number as people write it: "+92 300 0000000".
export function whatsappDisplay(number: string) {
  return `+${number.slice(0, 2)} ${number.slice(2, 5)} ${number.slice(5)}`;
}

// Any common way of writing a Pakistani mobile (0300..., +92300..., 0092300...)
// as digits with the country code, or null when it isn't one.
export function toWhatsappNumber(input: string): string | null {
  const match = input
    .replace(/[\s\-()]/g, '')
    .match(/^(?:\+92|0092|92|0)(3\d{9})$/);
  return match ? `92${match[1]}` : null;
}
