// Brand and market settings. Renaming the brand or changing the currency is a
// change here only; text that shows the name gets it as the {brand} value.
export const site = {
  name: 'Bunnies Garden',
  currency: 'PKR',
  // "Today" for care tasks is this zone's day, not the server's.
  timeZone: 'Asia/Karachi',
  // DUMMY: WhatsApp number in digits with the country code (923001234567).
  // Swap in the real one before launch (launch checklist).
  whatsapp: '923000000000',
  // The city buyers come to for pick-up. Null hides it.
  city: null as string | null,
  // Social pages, full links. Null hides the icon.
  social: {
    instagram: null as string | null,
    facebook: null as string | null,
    youtube: null as string | null,
  },
  // A care task is "due soon" this many days before its due date.
  dueSoonDays: 2,
} as const;
