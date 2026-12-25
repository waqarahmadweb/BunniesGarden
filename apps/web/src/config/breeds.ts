// The breeds sold in Pakistan, for the admin's breed lists. The first one is
// picked for a new rabbit. Lop breeds have ears that hang down, so the
// drawing follows the breed and nobody has to be asked. The names visitors read
// are under "Breeds" in the messages.
export const breeds = [
  { name: 'Holland Lop', lop: true },
  { name: 'Mini Lop', lop: true },
  { name: 'Lionhead', lop: false },
  { name: 'Netherland Dwarf', lop: false },
  { name: 'Dutch', lop: false },
  { name: 'Angora', lop: false },
  { name: 'Mini Rex', lop: false },
  { name: 'New Zealand White', lop: false },
  { name: 'Desi (local)', lop: false },
] as const;

export const isLop = (breed: string) =>
  breeds.some((item) => item.name === breed && item.lop);
