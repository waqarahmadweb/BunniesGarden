import { Baloo_2, Noto_Nastaliq_Urdu, Nunito } from 'next/font/google';

// The site typefaces. Swapping one is a change here only: tokens.css reads
// them through these CSS variables.
const sansFont = Nunito({
  subsets: ['latin'],
  variable: '--font-brand-sans',
  display: 'swap',
});

// Headings and prices (font-display).
const displayFont = Baloo_2({
  subsets: ['latin'],
  variable: '--font-brand-display',
  display: 'swap',
});

// Urdu readers expect Nastaliq. Not preloaded: only Urdu pages download it.
const urduFont = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  variable: '--font-brand-urdu',
  display: 'swap',
  preload: false,
});

export const fontVariables = [
  sansFont.variable,
  displayFont.variable,
  urduFont.variable,
].join(' ');
