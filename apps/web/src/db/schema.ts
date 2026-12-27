import { relations, sql } from 'drizzle-orm';
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// An uploaded photo or video (Cloudinary). Kept as a list on its rabbit, pair
// or litter: the first one is the cover, and the order is the owner's.
export type Photo = {
  src: string;
  // A video: pages show a still from it until it is played.
  video?: boolean;
  width: number;
  height: number;
  // Cloudinary's id for the file, used to delete it when the photo is removed.
  publicId?: string;
  // What the picture shows, written under it. Only a guide's photos have one.
  nameEn?: string;
  nameUr?: string;
};

export const sexEnum = pgEnum('sex', ['male', 'female']);
// A pet lives at home and never shows in the shop (AGENTS.md, "Rabbits").
export const rabbitStatusEnum = pgEnum('rabbit_status', [
  'pet',
  'for_sale',
  'reserved',
  'sold',
]);
export const orderStatusEnum = pgEnum('order_status', [
  'new',
  'confirmed',
  'done',
  'cancelled',
]);
// How the buyer gets the rabbit: comes for it, or it is sent.
export const deliveryWayEnum = pgEnum('delivery_way', ['pickup', 'delivery']);
export const costKindEnum = pgEnum('cost_kind', ['feed', 'vet', 'other']);
export const careScopeEnum = pgEnum('care_scope', ['room', 'rabbit']);

const timestamps = {
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
};

// ---- Shop -----------------------------------------------------------------

export const rabbits = pgTable(
  'rabbits',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    breed: text('breed').notNull(),
    sex: sexEnum('sex').notNull(),
    // Only the birth date is stored; ages are worked out from it.
    birthDate: date('birth_date', { mode: 'string' }).notNull(),
    // Whole rupees. Null for pets, which are not for sale.
    price: integer('price'),
    // The lower price while it is on sale. Null when there is no discount.
    salePrice: integer('sale_price'),
    // How many rabbits just like this one are still here. Selling one takes one
    // off; at zero the status turns to sold.
    quantity: integer('quantity').notNull().default(1),
    status: rabbitStatusEnum('status').notNull().default('pet'),
    // Buyers can have it only together with a partner.
    pairOnly: boolean('pair_only').notNull().default(false),
    colorEn: text('color_en').notNull().default(''),
    colorUr: text('color_ur').notNull().default(''),
    aboutEn: text('about_en').notNull().default(''),
    aboutUr: text('about_ur').notNull().default(''),
    // Coat colour for the drawing shown until photos are uploaded.
    coat: text('coat').notNull().default('#d9b48f'),
    photos: jsonb('photos').$type<Photo[]>().notNull().default([]),
    // What buyers ask about first. The page names only what is true.
    vaccinated: boolean('vaccinated').notNull().default(false),
    dewormed: boolean('dewormed').notNull().default(false),
    litterTrained: boolean('litter_trained').notNull().default(false),
    // Parents, when they are our own rabbits.
    motherId: uuid('mother_id').references((): AnyPgColumn => rabbits.id, {
      onDelete: 'set null',
    }),
    fatherId: uuid('father_id').references((): AnyPgColumn => rabbits.id, {
      onDelete: 'set null',
    }),
    // Set while the status is "sold": the shop's day and the final price.
    soldOn: date('sold_on', { mode: 'string' }),
    soldPrice: integer('sold_price'),
    ...timestamps,
  },
  (table) => [
    // The last guard behind the forms: an empty price passes, a wrong one
    // never does.
    check('rabbits_price_check', sql`${table.price} > 0`),
    check(
      'rabbits_sale_price_check',
      sql`${table.salePrice} is null or (${table.price} is not null and ${table.salePrice} > 0 and ${table.salePrice} < ${table.price})`,
    ),
    check('rabbits_sold_price_check', sql`${table.soldPrice} >= 0`),
    check('rabbits_quantity_check', sql`${table.quantity} >= 0`),
    // What the shop shows has a price and is still here.
    check(
      'rabbits_in_shop_check',
      sql`${table.status} not in ('for_sale', 'reserved') or (${table.price} is not null and ${table.quantity} > 0)`,
    ),
  ],
);

export const pairs = pgTable(
  'pairs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    slug: text('slug').notNull().unique(),
    maleId: uuid('male_id')
      .notNull()
      .references(() => rabbits.id, { onDelete: 'cascade' }),
    femaleId: uuid('female_id')
      .notNull()
      .references(() => rabbits.id, { onDelete: 'cascade' }),
    // Its own price, lower than the two single prices together. Null: the two
    // prices added.
    price: integer('price'),
    aboutEn: text('about_en').notNull().default(''),
    aboutUr: text('about_ur').notNull().default(''),
    photos: jsonb('photos').$type<Photo[]>().notNull().default([]),
    ...timestamps,
  },
  (table) => [
    index('pairs_male_idx').on(table.maleId),
    index('pairs_female_idx').on(table.femaleId),
    check('pairs_price_check', sql`${table.price} > 0`),
  ],
);

// Litters on the way, shown as "Coming soon" until they are listed.
export const litters = pgTable('litters', {
  id: uuid('id').primaryKey().defaultRandom(),
  breed: text('breed').notNull(),
  birthDate: date('birth_date', { mode: 'string' }).notNull(),
  readyDate: date('ready_date', { mode: 'string' }).notNull(),
  count: integer('count').notNull(),
  // How many boys and girls, once known. Null hides them.
  males: integer('males'),
  females: integer('females'),
  motherId: uuid('mother_id').references(() => rabbits.id, {
    onDelete: 'set null',
  }),
  fatherId: uuid('father_id').references(() => rabbits.id, {
    onDelete: 'set null',
  }),
  noteEn: text('note_en').notNull().default(''),
  noteUr: text('note_ur').notNull().default(''),
  coat: text('coat').notNull().default('#e9c39b'),
  photos: jsonb('photos').$type<Photo[]>().notNull().default([]),
  visible: boolean('visible').notNull().default(true),
  ...timestamps,
});

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    // What was ordered, as the buyer saw it (kept even if the rabbit is
    // later edited or removed).
    item: text('item').notNull(),
    rabbitId: uuid('rabbit_id').references(() => rabbits.id, {
      onDelete: 'set null',
    }),
    pairId: uuid('pair_id').references(() => pairs.id, {
      onDelete: 'set null',
    }),
    boyId: uuid('boy_id').references(() => rabbits.id, {
      onDelete: 'set null',
    }),
    girlId: uuid('girl_id').references(() => rabbits.id, {
      onDelete: 'set null',
    }),
    // A baby asked for from a litter on the way.
    litterId: uuid('litter_id').references(() => litters.id, {
      onDelete: 'set null',
    }),
    name: text('name').notNull(),
    phone: text('phone').notNull(),
    city: text('city').notNull(),
    note: text('note').notNull().default(''),
    // What the buyer was asked to pay. Null when nothing was picked yet.
    price: integer('price'),
    // How many rabbits it is for: 2 for a pair.
    quantity: integer('quantity').notNull().default(1),
    // Set when it is marked sold: the shop's day.
    soldOn: date('sold_on', { mode: 'string' }),
    // A sale the owner wrote in, not sent from the order form.
    manual: boolean('manual').notNull().default(false),
    // The owner's own note. Never shown to the buyer.
    adminNote: text('admin_note').notNull().default(''),
    // Paid before the rabbit is handed over, in whole rupees.
    advance: integer('advance').notNull().default(0),
    // Null until agreed.
    deliveryWay: deliveryWayEnum('delivery_way'),
    // The day agreed for pick-up or delivery.
    deliverOn: date('deliver_on', { mode: 'string' }),
    // The address, the cargo company, the receipt number...
    deliveryNote: text('delivery_note').notNull().default(''),
    status: orderStatusEnum('status').notNull().default('new'),
    ...timestamps,
  },
  (table) => [
    check('orders_price_check', sql`${table.price} >= 0`),
    check('orders_advance_check', sql`${table.advance} >= 0`),
    check('orders_quantity_check', sql`${table.quantity} >= 1`),
  ],
);

// What the rabbits cost the owner, to work out the profit.
export const costs = pgTable(
  'costs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    kind: costKindEnum('kind').notNull(),
    // Whole rupees.
    amount: integer('amount').notNull(),
    spentOn: date('spent_on', { mode: 'string' }).notNull(),
    note: text('note').notNull().default(''),
    ...timestamps,
  },
  (table) => [check('costs_amount_check', sql`${table.amount} > 0`)],
);

// A care guide's part: a heading and its text, in both languages.
export type GuideSection = {
  headingEn: string;
  headingUr: string;
  textEn: string;
  textUr: string;
};

export const guides = pgTable('guides', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleUr: text('title_ur').notNull().default(''),
  summaryEn: text('summary_en').notNull().default(''),
  summaryUr: text('summary_ur').notNull().default(''),
  minutes: integer('minutes').notNull().default(5),
  // A YouTube video id; null when the guide has no video.
  videoId: text('video_id'),
  sections: jsonb('sections').$type<GuideSection[]>().notNull().default([]),
  photos: jsonb('photos').$type<Photo[]>().notNull().default([]),
  // Order in lists: lower first.
  position: integer('position').notNull().default(0),
  published: boolean('published').notNull().default(true),
  ...timestamps,
});

// The site colours the owner picked (src/lib/theme.ts turns them into the
// colour tokens). Null keeps the ones in tokens.css.
export type SiteTheme = { look: string; primary: string; secondary: string };

// The shop's contact details and colours: one row, edited in the admin.
export const settings = pgTable('settings', {
  id: integer('id').primaryKey().default(1),
  // Digits with the country code: 923001234567.
  whatsapp: text('whatsapp').notNull(),
  // Where buyers collect their rabbit. Empty hides it.
  city: text('city').notNull().default(''),
  cityUr: text('city_ur').notNull().default(''),
  instagram: text('instagram').notNull().default(''),
  facebook: text('facebook').notNull().default(''),
  youtube: text('youtube').notNull().default(''),
  theme: jsonb('theme').$type<SiteTheme>(),
  // Where, how and for how much rabbits are sent. Empty hides it.
  deliveryEn: text('delivery_en').notNull().default(''),
  deliveryUr: text('delivery_ur').notNull().default(''),
  ...timestamps,
});

// What real buyers said, written in by the owner.
export const reviews = pgTable('reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  city: text('city').notNull().default(''),
  stars: integer('stars').notNull().default(5),
  textEn: text('text_en').notNull(),
  textUr: text('text_ur').notNull().default(''),
  photos: jsonb('photos').$type<Photo[]>().notNull().default([]),
  published: boolean('published').notNull().default(true),
  ...timestamps,
});

// Buyers waiting for a breed: "tell me when you have one".
export const breedAlerts = pgTable('breed_alerts', {
  id: uuid('id').primaryKey().defaultRandom(),
  // A breed's name, or empty for any.
  breed: text('breed').notNull().default(''),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  // Set once the owner has told them.
  answeredAt: timestamp('answered_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// ---- Care to-do list (admin only) -----------------------------------------

// A repeating job: for the whole room, or for one rabbit.
export const careTasks = pgTable(
  'care_tasks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    title: text('title').notNull(),
    scope: careScopeEnum('scope').notNull(),
    // Set when scope is "rabbit".
    rabbitId: uuid('rabbit_id').references(() => rabbits.id, {
      onDelete: 'cascade',
    }),
    everyDays: integer('every_days').notNull(),
    // Null until done once: the task then counts as due now.
    lastDoneOn: date('last_done_on', { mode: 'string' }),
    ...timestamps,
  },
  (table) => [index('care_tasks_rabbit_idx').on(table.rabbitId)],
);

// Each time a task was done: the care history.
export const careLogs = pgTable(
  'care_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    taskId: uuid('task_id')
      .notNull()
      .references(() => careTasks.id, { onDelete: 'cascade' }),
    doneOn: date('done_on', { mode: 'string' }).notNull(),
    note: text('note').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('care_logs_task_idx').on(table.taskId)],
);

export const careTasksRelations = relations(careTasks, ({ one, many }) => ({
  rabbit: one(rabbits, {
    fields: [careTasks.rabbitId],
    references: [rabbits.id],
  }),
  logs: many(careLogs),
}));

export const careLogsRelations = relations(careLogs, ({ one }) => ({
  task: one(careTasks, {
    fields: [careLogs.taskId],
    references: [careTasks.id],
  }),
}));

// ---- Admin sign-in (Better Auth's tables) ---------------------------------

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  ...timestamps,
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at').notNull(),
    token: text('token').notNull().unique(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    ...timestamps,
  },
  (table) => [index('session_user_idx').on(table.userId)],
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    ...timestamps,
  },
  (table) => [index('account_user_idx').on(table.userId)],
);

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    ...timestamps,
  },
  (table) => [index('verification_identifier_idx').on(table.identifier)],
);

// Counted tries per visitor address: wrong admin passwords and sent orders
// (src/lib/limit.ts).
export const loginAttempts = pgTable('login_attempts', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  // When this run of wrong tries began; the lock ends a while after it.
  firstAt: timestamp('first_at').defaultNow().notNull(),
});
