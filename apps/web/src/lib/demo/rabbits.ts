// Sample data for the shop until the database is built (roadmap step 1).
// Delete this file when real rabbits load from the database.

export type Sex = 'male' | 'female';

// Text visitors read, in both site languages (AGENTS.md, "Languages").
export type Localized = { en: string; ur: string };

// An uploaded photo (Cloudinary once uploads are built). The size is kept so
// the page saves the right space before the photo arrives.
export type Photo = { src: string; width: number; height: number };

export type DemoRabbit = {
  id: string;
  // The rabbit's page address: /rabbits/<slug>.
  slug: string;
  // Rabbit names and breed names are proper names: shown as written.
  name: string;
  breed: string;
  sex: Sex;
  // Only the birth date is stored; the age shown is worked out from it.
  birthDate: string;
  price: number;
  color: Localized;
  about: Localized;
  // Coat colour for the drawn placeholder until real photos exist.
  coat: string;
  // Lop breeds have ears that hang down; the drawing follows.
  lop: boolean;
  // Photos, first one is the cover. Empty shows the drawing instead.
  photos: Photo[];
};

export type DemoPair = {
  id: string;
  // The pair's page address: /pairs/<slug>.
  slug: string;
  maleId: string;
  femaleId: string;
  price: number;
  // Why these two go well together.
  about: Localized;
  // Photos of the two together. Empty shows both drawings.
  photos: Photo[];
};

// A litter on the way: shown on the home page until it is ready to list.
export type DemoUpcoming = {
  id: string;
  breed: string;
  birthDate: string;
  // The day the babies can leave their mother and be listed.
  readyDate: string;
  count: number;
  note: Localized;
  coat: string;
  lop: boolean;
  photos: Photo[];
};

export const demoRabbits: DemoRabbit[] = [
  {
    id: 'r1',
    slug: 'mochi',
    name: 'Mochi',
    breed: 'Holland Lop',
    sex: 'female',
    birthDate: '2026-09-02',
    price: 14000,
    color: { en: 'Fawn', ur: 'ہلکا بادامی' },
    about: {
      en: 'Calm and gentle. Loves sitting in laps and nibbling fresh coriander.',
      ur: 'پرسکون اور نرم مزاج۔ گود میں بیٹھنا اور تازہ دھنیا کھانا پسند کرتی ہے۔',
    },
    coat: '#d9b48f',
    lop: true,
    photos: [],
  },
  {
    id: 'r2',
    slug: 'badal',
    name: 'Badal',
    breed: 'Lionhead',
    sex: 'male',
    birthDate: '2026-12-04',
    price: 12500,
    color: { en: 'White', ur: 'سفید' },
    about: {
      en: 'A fluffy little mane and a big heart. Curious about everything.',
      ur: 'گھنی ننھی ایال اور بڑا دل۔ ہر چیز کے بارے میں متجسس۔',
    },
    coat: '#f4f1ec',
    lop: false,
    photos: [],
  },
  {
    id: 'r3',
    slug: 'cocoa',
    name: 'Cocoa',
    breed: 'Mini Rex',
    sex: 'male',
    birthDate: '2026-07-11',
    price: 11000,
    color: { en: 'Chocolate', ur: 'چاکلیٹی' },
    about: {
      en: 'Playful and quick. Does happy jumps when it is time to play.',
      ur: 'چنچل اور پھرتیلا۔ کھیل کے وقت خوشی سے اچھلتا ہے۔',
    },
    coat: '#7a5543',
    lop: false,
    photos: [],
  },
  {
    id: 'r4',
    slug: 'chandni',
    name: 'Chandni',
    breed: 'Netherland Dwarf',
    sex: 'female',
    birthDate: '2026-10-30',
    price: 16000,
    color: { en: 'Silver grey', ur: 'سلور گرے' },
    about: {
      en: 'Tiny and bright-eyed. Small enough for a flat.',
      ur: 'ننھی اور چمکدار آنکھوں والی۔ فلیٹ کے لیے بھی مناسب۔',
    },
    coat: '#c9c6c2',
    lop: false,
    photos: [],
  },
  {
    id: 'r5',
    slug: 'biscuit',
    name: 'Biscuit',
    breed: 'Holland Lop',
    sex: 'male',
    birthDate: '2026-08-05',
    price: 13500,
    color: { en: 'Orange', ur: 'نارنجی' },
    about: {
      en: 'Soft lop ears and an easy-going nature. Great with children.',
      ur: 'نرم لٹکتے کان اور آسان مزاج۔ بچوں کے ساتھ بہت اچھا۔',
    },
    coat: '#e3a868',
    lop: true,
    photos: [],
  },
  {
    id: 'r6',
    slug: 'hazel',
    name: 'Hazel',
    breed: 'Dutch',
    sex: 'female',
    birthDate: '2025-11-30',
    price: 9500,
    color: { en: 'Dark brown', ur: 'گہرا بھورا' },
    about: {
      en: 'Classic Dutch markings. Smart, tidy and quick to learn.',
      ur: 'روایتی ڈچ نشانات۔ سمجھدار، صاف ستھری اور جلد سیکھنے والی۔',
    },
    coat: '#5b4a42',
    lop: false,
    photos: [],
  },
];

export const demoPairs: DemoPair[] = [
  {
    id: 'p1',
    slug: 'biscuit-and-mochi',
    maleId: 'r5',
    femaleId: 'r1',
    price: 24000,
    about: {
      en: 'Two calm Holland Lops, a month apart. They already share a pen and groom each other.',
      ur: 'دو پرسکون ہالینڈ لوپ، عمر میں ایک ماہ کا فرق۔ پہلے سے ایک ساتھ رہتے ہیں اور ایک دوسرے کو سنوارتے ہیں۔',
    },
    photos: [],
  },
  {
    id: 'p2',
    slug: 'cocoa-and-hazel',
    maleId: 'r3',
    femaleId: 'r6',
    price: 18000,
    about: {
      en: 'A playful boy and a smart older girl. She keeps him in line, he keeps her busy.',
      ur: 'ایک چنچل نر اور ایک سمجھدار بڑی مادہ۔ وہ اسے سنبھالتی ہے، وہ اسے مصروف رکھتا ہے۔',
    },
    photos: [],
  },
];

export const demoUpcoming: DemoUpcoming[] = [
  {
    id: 'u1',
    breed: 'Holland Lop',
    birthDate: '2026-12-01',
    readyDate: '2027-01-26',
    count: 4,
    note: {
      en: 'From the sister of Mochi: soft fawn and orange babies.',
      ur: 'موچی کی بہن کے بچے: نرم بادامی اور نارنجی۔',
    },
    coat: '#e9c39b',
    lop: true,
    photos: [],
  },
  {
    id: 'u2',
    breed: 'Lionhead',
    birthDate: '2026-11-18',
    readyDate: '2027-01-13',
    count: 3,
    note: {
      en: 'Fluffy white and grey babies with little manes.',
      ur: 'ننھی ایال والے روئی جیسے سفید اور سرمئی بچے۔',
    },
    coat: '#ece8e2',
    lop: false,
    photos: [],
  },
];
