import { site } from '@/config/site';

// A wa.me link that opens a chat with the owner, with the message typed in.
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

// The WhatsApp number as people write it: "+92 300 0000000".
export function whatsappDisplay() {
  const digits = site.whatsapp;
  return `+${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
}
