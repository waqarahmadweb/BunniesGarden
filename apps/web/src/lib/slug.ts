// A page address from a name: "Mochi Bun" becomes "mochi-bun". Names in
// other scripts fall back to "rabbit".
export function slugify(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'rabbit';
}

// The first free address: "mochi", then "mochi-2", "mochi-3"...
export function uniqueSlug(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  let number = 2;
  while (taken.has(`${base}-${number}`)) number += 1;
  return `${base}-${number}`;
}

// The address that goes with a name: the one it has while it still fits, so
// shared links keep working, else the first free one.
export function slugFor(name: string, current: string, taken: Set<string>) {
  const base = slugify(name);
  const fits =
    current === base ||
    (current.startsWith(`${base}-`) &&
      /^\d+$/.test(current.slice(base.length + 1)));
  return fits ? current : uniqueSlug(base, taken);
}
