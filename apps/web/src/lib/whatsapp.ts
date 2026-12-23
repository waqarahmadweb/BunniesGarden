// A wa.me link that opens a chat with the owner, with the message typed in.
// The number is digits with the country code (923001234567).
export function whatsappLink(number: string, message?: string) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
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
