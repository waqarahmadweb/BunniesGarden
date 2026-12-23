import type { SiteTheme } from '@/db/schema';

// The site colours the owner can change in Settings. They replace the colour
// tokens of tokens.css when a page is shown, so a new colour needs no build.
// Boys' sky and girls' blush stay as they are: those two carry a meaning.

const hexPattern = /^#[0-9a-f]{6}$/i;

// The overall pastel: soft panels (meadow), the second tint (hay), the page
// behind everything (canvas) and small quiet buttons (chip). "garden" is the
// original and copies tokens.css.
export const looks = {
  garden: {
    meadow: '#eef6e6',
    hay: '#f8edc8',
    canvas: '#faf8f3',
    chip: '#f0ede4',
  },
  mint: {
    meadow: '#e2f5ee',
    hay: '#e9f3d2',
    canvas: '#f6faf8',
    chip: '#e7efeb',
  },
  sky: {
    meadow: '#e6f0fb',
    hay: '#e4f3f1',
    canvas: '#f7f9fc',
    chip: '#e9edf3',
  },
  lavender: {
    meadow: '#efeafb',
    hay: '#fbe8f2',
    canvas: '#faf8fc',
    chip: '#eeeaf3',
  },
  blossom: {
    meadow: '#fdeaf0',
    hay: '#fdf0dc',
    canvas: '#fdf9f9',
    chip: '#f5ebed',
  },
  honey: {
    meadow: '#fcf1d6',
    hay: '#fbe3cf',
    canvas: '#fdfaf4',
    chip: '#f4ecdd',
  },
} as const;
export type Look = keyof typeof looks;
export const lookNames = Object.keys(looks) as Look[];

// Ready colours to pick from. Any other can be mixed by hand.
export const primaries = [
  '#3f7d4e',
  '#0f766e',
  '#2f6db3',
  '#7450a8',
  '#b5406f',
  '#8a5a36',
];
export const secondaries = [
  '#e07a2e',
  '#d9577b',
  '#c98a12',
  '#4a90c2',
  '#8f6cc9',
  '#4f9a63',
];

export const originalTheme: SiteTheme = {
  look: 'garden',
  primary: primaries[0],
  secondary: secondaries[0],
};

const channels = (hex: string) =>
  [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

// How well two colours read on each other (WCAG contrast, 1 to 21).
export function contrast(a: string, b: string) {
  const [light, dark] = [a, b]
    .map((hex) => {
      const [r, g, blue] = channels(hex).map((value) => {
        const part = value / 255;
        return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * blue;
    })
    .sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

// The same colour, darkened step by step until it reads on `on`.
function darkenFor(hex: string, on: string, atLeast: number) {
  let color = hex;
  while (contrast(color, on) < atLeast) {
    color = `#${channels(color)
      .map((value) =>
        Math.floor(value * 0.96)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')}`;
  }
  return color;
}

// Makes any choice safe to use: a known look, real colours, and dark enough
// that white text on them, and they on the pastel, stay easy to read.
export function safeTheme(theme: SiteTheme): SiteTheme & { look: Look } {
  const look = theme.look in looks ? (theme.look as Look) : 'garden';
  const primary = hexPattern.test(theme.primary)
    ? theme.primary
    : originalTheme.primary;
  const secondary = hexPattern.test(theme.secondary)
    ? theme.secondary
    : originalTheme.secondary;
  return {
    look,
    // The original green is measured on white; others also carry text on pastel.
    primary: darkenFor(primary.toLowerCase(), looks[look].meadow, 4.4),
    // Small marks and badges with bold white text: 3:1 is enough.
    secondary: darkenFor(secondary.toLowerCase(), '#ffffff', 2.9),
  };
}

// The colour tokens for a theme, for a style attribute.
export function themeTokens(theme: SiteTheme) {
  const { look, primary, secondary } = safeTheme(theme);
  return {
    '--color-meadow': looks[look].meadow,
    '--color-hay': looks[look].hay,
    '--color-canvas': looks[look].canvas,
    '--color-chip': looks[look].chip,
    '--color-brand': primary,
    '--color-brand-soft': `color-mix(in oklab, ${primary} 12%, white)`,
    '--color-accent': secondary,
    '--color-accent-soft': `color-mix(in oklab, ${secondary} 12%, white)`,
  } as React.CSSProperties;
}
