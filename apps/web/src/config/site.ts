// Brand and market settings (contact details live in the database, edited in
// the admin). Renaming the brand or changing the currency is a
// change here only; text that shows the name gets it as the {brand} value.
export const site = {
  name: 'Bunnies Garden',
  currency: 'PKR',
  // "Today" for care tasks is this zone's day, not the server's.
  timeZone: 'Asia/Karachi',
  // A care task is "due soon" this many days before its due date.
  dueSoonDays: 2,
} as const;
