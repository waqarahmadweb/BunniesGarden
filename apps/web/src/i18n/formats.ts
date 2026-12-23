import type { Formats } from 'next-intl';
import { site } from '@/config/site';

// Shared number and date styles, used as format.number(x, 'money').
export const formats = {
  number: {
    // "PKR 18,500": prices are whole rupees, so no decimals.
    money: {
      style: 'currency',
      currency: site.currency,
      currencyDisplay: 'code',
      maximumFractionDigits: 0,
    },
  },
  dateTime: {
    // "12 Oct 2026", for birth dates and care history.
    long: { day: 'numeric', month: 'short', year: 'numeric' },
    // "Mon 12 Oct", for due dates in the care list.
    short: { weekday: 'short', day: 'numeric', month: 'short' },
    // "12 Oct, 3:45 pm", for when an order came in.
    when: {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    },
  },
} satisfies Formats;
