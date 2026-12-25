# AGENTS.md (web)

Rules for the website: the public shop and the admin. Read the root
[AGENTS.md](../../AGENTS.md) first: what Bunnies Garden is, the product rules,
git and working rules. Paths here are relative to `apps/web/`; run its `pnpm`
commands from this folder.

## Stack

| Area       | Choice                                                             |
| ---------- | ------------------------------------------------------------------ |
| Framework  | Next.js 16 (App Router, Cache Components, Turbopack), React 19     |
| Styling    | Tailwind CSS 4 with our own tokens only (`src/styles/tokens.css`)  |
| Languages  | next-intl: English (`/`) and Urdu (`/ur`, right to left)           |
| Database   | Neon Postgres (HTTP driver) with Drizzle, `src/db/`                |
| Admin auth | Better Auth, email and password, one owner account (`ADMIN_EMAIL`) |
| Images     | Cloudinary: photos and videos, `src/lib/admin/photos.ts`           |
| Lint       | oxlint, Prettier (root config)                                     |

Decisions: [../../docs/decisions/](../../docs/decisions/README.md).

This Next.js version is newer than most training data. Before using a Next.js
API, read its guide in `node_modules/next/dist/docs/`.

## Layout

```
src/
  app/
    [locale]/            every page lives here; layout.tsx is the root layout
      layout.tsx         <html lang dir>, fonts, metadata, translations
      (shop)/            public pages, with the shop header and footer
        page.tsx         home
        rabbits/         all rabbits, with a boys or girls switch
        rabbits/[slug]/  one rabbit's page, with its loading skeleton
        pairs/           ready-made pairs and the pair builder
        pairs/[slug]/    one ready-made pair's page, with its loading skeleton
        order/           the order form and its server action
        privacy/         what the site keeps about visitors
        coming-soon/     litters on the way; [slug]/ one litter's page
        about/, contact/ about me; contact ways and questions people ask
        guides/          care guides list; guides/[slug]/ one guide with its video
      admin/
        (auth)/          login/ and setup/ (one-time owner account)
        (panel)/         the admin frame: menu, reminders bell, sign-out
          overview/      new orders, care due, profit and sales
          care/          care to-do list with history
          rabbits/       rabbits list, new/, [id]/ edit
          pairs/         ready-made pairs list, new/, [id]/ edit with photos
          costs/         what is spent on the rabbits, for the profit
          visits/        visitors (Vercel) and photo storage credits (Cloudinary)
          litters/       Coming soon litters list, new/, [id]/ edit with photos,
                         [id]/list/ turns the babies into rabbits
          waiting/       buyers who asked for a breed
          reviews/       what buyers said: list, new/, [id]/ edit
          guides/        care guides list, new/, [id]/ edit with its parts
                         and photos
          account/       the owner's email and password change
          orders/        orders list with filters and pages; [id]/ one order: confirm,
                         mark sold, cancel or undo; new/ writes in a sale made
                         outside the site
      not-found.tsx      translated 404
      error.tsx          translated error page with retry
      [...rest]/         sends unknown paths to not-found
    global-error.tsx     last resort when the root layout fails
    icon.tsx             site icon; apple-icon.tsx for phones
    opengraph-image.tsx  link preview picture
    shop.webmanifest/, admin.webmanifest/, app-icons/
                         the site as two installable apps (src/lib/web-app.ts)
    sitemap.ts, robots.ts  for search engines
  config/
    site.ts              brand name, currency, time zone
    env.ts               env vars, read in one place
    fonts.ts             the site fonts (English and Urdu)
  i18n/
    routing.ts           languages, default, URL prefix, text direction
    request.ts           loads messages, time zone and formats per request
    formats.ts           shared number and date formats (money, dates)
    navigation.ts        Link, redirect, useRouter that keep the language
  messages/              en.json and ur.json: every word visitors read
  styles/
    tokens.css           the design tokens
    globals.css          Tailwind, tokens, base styles
  components/
    layout/              header (with the phone's bottom bar), footer, CenteredPage
    locale-switcher.tsx  link to the same page in the other language
  proxy.ts               picks the language and redirects
```

Added as each part is built (keep to these names):

```
src/
  db/                    Drizzle schema (schema.ts) and client (index.ts); server only
  components/ui/         design-system pieces (Button, Input, Skeleton, ...)
  components/<feature>/  one folder per feature: rabbits/, pairs/, care/, blog/
drizzle/                 generated migrations, never hand-edited
```

Generated files, never hand-edited: `next-env.d.ts`, `.next/`, `drizzle/`.

## Commands

```bash
pnpm dev              # http://localhost:3002
pnpm build            # production build
pnpm start            # serve the build
pnpm typecheck        # route types + tsc
pnpm lint             # oxlint
pnpm format           # prettier
pnpm db:generate      # new migration from src/db/schema.ts
pnpm db:migrate       # apply migrations to DATABASE_URL (ask first)
pnpm db:studio        # browse the database
```

## Change points

Choices that may change later each live in one place. Change them there,
never by editing components one by one.

| To change                  | Edit                                                   |
| -------------------------- | ------------------------------------------------------ |
| Brand name                 | `src/config/site.ts` (text gets it as `{brand}`)       |
| Colours, type sizes, radii | `src/styles/tokens.css`                                |
| The owner's own colours    | Admin, Settings; choices in `src/lib/theme.ts`         |
| Breeds, coat colours       | `src/config/breeds.ts`, `src/config/coats.ts`          |
| Fonts                      | `src/config/fonts.ts`                                  |
| Any text visitors read     | `src/messages/<locale>.json`                           |
| Languages, URL prefix      | `src/i18n/routing.ts`                                  |
| Currency, time zone        | `src/config/site.ts`; formats in `src/i18n/formats.ts` |
| WhatsApp, city, social     | Admin, Settings (database `settings` row)              |
| "Due soon" window for care | `src/config/site.ts` (`dueSoonDays`)                   |

## Rules

- **Admin guard.** Every admin page calls `requireAdmin()` and every admin
  Server Action calls `assertAdmin()` first (`src/lib/auth.ts`).
- **Server only for data.** Only Server Components, Server Actions and route
  handlers touch `src/db/` and secrets. Client components never import them.
- **Sign-in only through the login Server Action.** Better Auth's public
  sign-in and sign-up endpoints are off, because they would skip the limit
  on wrong passwords (`src/lib/limit.ts`).
- **Every Server Action checks the admin session first** when it changes
  data. Hiding a button is not a guard.
- **Validate every form on the server**, even when the browser checks it too.
- **Business rules live in `src/lib/`** (prices, pair rules, care status), as
  plain functions with no database calls, so they are easy to test.
- **Bigger admin forms use `useSaveForm`** and put English and Urdu text in
  a `BilingualField`, which fills the Urdu by itself (MyMemory, free, no
  key, `src/lib/translate.ts`). Dates use `DatePicker`.
- **Links use `@/i18n/navigation`**, never `next/link`, so they keep the
  language.
- **Text uses logical sides:** `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`,
  `text-start`. Never `ml-`, `mr-`, `left-`, `right-`, `text-left`.
- **No raw values in classes.** No `text-[17px]`, `bg-[#fff]`, `p-[13px]`.
  Add a token first.
- **Images** use `next/image` with real `alt` text from the messages or the
  rabbit's name.
- **Loading:** a page that waits for data has a `loading.tsx` or a Suspense
  skeleton. A button that sends a request shows a spinner and is disabled.

## Adding a language

1. Add its code to `locales` and `localeDirection` in `src/i18n/routing.ts`.
2. Copy `src/messages/en.json` to `src/messages/<code>.json` and translate it.
3. If it needs its own font, add it in `src/config/fonts.ts` and a
   `html:lang(<code>)` rule in `src/styles/globals.css`.
4. Add its fields to the database text that visitors read.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
