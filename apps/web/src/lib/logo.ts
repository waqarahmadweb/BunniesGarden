// The Bunnies Garden mark: a rabbit whose second ear is a leaf. One drawing
// for the page logo, the site icon and the link preview picture.

type Palette = {
  ground: string;
  rabbit: string;
  inner: string;
  eye: string;
  nose: string;
};

// On the page: the colour tokens themselves.
export const pagePalette: Palette = {
  ground: 'var(--color-meadow)',
  rabbit: 'var(--color-brand)',
  inner: 'var(--color-blush)',
  eye: 'var(--color-canvas)',
  nose: 'var(--color-accent)',
};

// Image files can't read CSS, so these copy tokens.css (meadow, brand,
// blush, canvas, accent). Change them together.
export const filePalette: Palette = {
  ground: '#eef6e6',
  rabbit: '#3f7d4e',
  inner: '#fbe4dc',
  eye: '#faf8f3',
  nose: '#e07a2e',
};

// The admin's app icon: a white rabbit on the green.
export const adminPalette: Palette = {
  ground: filePalette.rabbit,
  rabbit: '#ffffff',
  inner: filePalette.inner,
  eye: filePalette.rabbit,
  nose: filePalette.nose,
};

export function logoSvg(colors: Palette, { ground = true } = {}) {
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">',
    ground ? `<circle cx="32" cy="32" r="32" fill="${colors.ground}"/>` : '',
    `<g fill="${colors.rabbit}">`,
    '<ellipse cx="24.5" cy="20" rx="5.5" ry="13.5" transform="rotate(-14 24.5 20)"/>',
    '<path d="M36.5 30C32 21 35 9.5 46.5 4.5C50 15 47 25.5 36.5 30Z"/>',
    '<circle cx="32" cy="41.5" r="15.5"/>',
    '</g>',
    `<ellipse cx="24.5" cy="21" rx="2.2" ry="8.5" transform="rotate(-14 24.5 21)" fill="${colors.inner}"/>`,
    `<path d="M38.5 27Q42 17.5 45.5 9" fill="none" stroke="${colors.ground}" stroke-width="1.8" stroke-linecap="round"/>`,
    `<circle cx="26.5" cy="40" r="2.3" fill="${colors.eye}"/>`,
    `<circle cx="37.5" cy="40" r="2.3" fill="${colors.eye}"/>`,
    `<ellipse cx="32" cy="45.5" rx="2.6" ry="1.9" fill="${colors.nose}"/>`,
    '</svg>',
  ].join('');
}

// For <img src> in generated pictures.
export const logoDataUri = (colors: Palette = filePalette) =>
  `data:image/svg+xml;base64,${Buffer.from(logoSvg(colors)).toString('base64')}`;
