import type { Sex } from '@/lib/demo/rabbits';

// Boys sit on sky, girls on blush, everywhere, so the sex reads at a glance.
export const sexTint: Record<Sex, string> = {
  male: 'bg-sky',
  female: 'bg-blush',
};

export const sexSymbol: Record<Sex, string> = {
  male: '♂',
  female: '♀',
};
