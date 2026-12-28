# AGENTS.md

Read this file before working in this repo. It covers what Bunnies Garden is,
where each part lives, and how work is done here. The app has its own
[apps/web/AGENTS.md](apps/web/AGENTS.md) with its stack, layout and rules.

## What Bunnies Garden is

A small rabbit business site with two sides:

1. **Public shop.** Visitors see the rabbits for sale, build a pair, buy a
   ready-made pair, and read care guides.
2. **Admin.** The owner manages rabbits, pairs, orders and blog posts, and
   runs a care to-do list for the rabbits at home.

- **Market:** Pakistan. Currency is PKR. Time zone is Asia/Karachi. Both live
  in `apps/web/src/config/site.ts`.
- **One user in the admin:** the owner. No customer accounts.
- Feature list and build order: [docs/roadmap.md](docs/roadmap.md).

## Where it runs

| What      | Address                                      |
| --------- | -------------------------------------------- |
| Live site | https://bunniesgarden.vercel.app             |
| Admin     | https://bunniesgarden.vercel.app/admin       |
| Local     | http://localhost:3002 (`pnpm dev`)           |
| Health    | `/api/health`: database, Cloudinary, sign-in |

- **One database** (Neon) serves both local and live: local test edits show
  on the live site.
- **Migrations run by themselves** on each live deploy, before the build
  (`apps/web/vercel.json`). What reaches master changes the live data.
- **Photos** go to Cloudinary (`CLOUDINARY_URL`).
- `/api/health` answers yes or no per service and names any missing
  setting, never a value. Check it after each deploy.

## Next up

The admin is complete. What's left before launch is in
[docs/launch-checklist.md](docs/launch-checklist.md); later ideas are in
[docs/future-work.md](docs/future-work.md).

## Product rules

These are the business rules. Code follows them; change them here first.

### Rabbits

- A rabbit has one status: **pet** (lives at home, never shown in the shop),
  **for sale**, **reserved** or **sold**.
- Age is worked out from the birth date (in shop time), never stored as a
  number. It shows in days under 2 weeks, weeks under 13 weeks, months under
  2 years, then years (`ageFrom` in `apps/web/src/lib/rabbits.ts`).
- The breed is picked from a short list (`apps/web/src/config/breeds.ts`).
  Whether the ears hang down follows from the breed; nobody is asked.
- **Several just like each other** (same colour, birth date and so on) are one
  rabbit with a quantity. Each sale takes one off; at zero it is sold.
- A sold rabbit keeps its sold date and final price, for the sales history.
- In the admin, sold rabbits show only in their own group, not in "All".
- A rabbit's page names its parents when they are ours, also when a parent
  is a pet.
- A page address follows the name: renaming a rabbit changes its address and
  those of its pairs. Old addresses stop working.
- Health facts (vaccinated, dewormed, litter trained) show only when true.
  Nothing is said about the rest.
- A sold rabbit's page stays up, says "Sold" and leads to similar rabbits.
- Reviews are real buyers' words, entered by the owner. Never made up.
- The shop shows only rabbits that are for sale. Reserved ones show with a
  "Reserved" mark and can't be picked.
- A rabbit can be **sold only as a pair**. It shows in the shop with a notice
  and leads to its pairs; buyers can't order it alone, and its WhatsApp message
  asks which pairs there are. The owner still can write in a sale of it alone.

### Prices

| What            | Price                                            |
| --------------- | ------------------------------------------------ |
| Single rabbit   | Its sale price if it has one, else its own price |
| Custom pair     | The two single prices added together             |
| Ready-made pair | Its own price (lower), else like a custom pair   |

- A pair is always one male and one female.
- A sale price is optional and lower than the price. The normal price shows
  crossed out beside it.
- A pair with its own price shows how much the buyer saves against the custom
  price. One without shows the two sale prices added, with the two normal
  prices added crossed out.
- A pair never costs more than its two rabbits do one by one.
- Any boy and girl have a pair page of their own (`/pairs/leo--luna`), with a
  link to copy in the pair builder. Search engines don't list it.
- A cargo box, feed and hay come free with every rabbit and pair.
- When a rabbit is reserved or sold, every pair that holds it is hidden.
- Money is stored as whole rupees (integers), never as floats.
- The database itself refuses a wrong price or stock (the checks in
  `apps/web/src/db/schema.ts`), as the last guard behind the forms.

### Buying

- A buyer can order a baby from a litter before it is listed. It has no price
  yet; the owner agrees on it.
- Two ways only: an **order form** and a **WhatsApp button**. No online
  payment.
- An order is a request. The owner confirms it in the admin, which marks the
  rabbits reserved, then sold. An order whose rabbit is no longer free can't
  be confirmed.
- **Every sale is an order.** A sale made outside the site is written in by the
  owner (Orders, Add a sale), and the overview counts sold orders. Undoing a
  sale cancels the order and puts its rabbits back on sale.
- The same buyer (phone number) asking for the same again, before the owner
  has answered, is one order. The newest details count.
- An order can hold an advance, how the buyer gets the rabbit (pick-up or
  delivery), the day, and the address or cargo details. Only the owner sees
  them.
- **Deleting:** a new or cancelled order can be deleted. A confirmed one is
  cancelled first. A sale stays for the totals; only the buyer's details are
  deleted.
- The WhatsApp button opens a chat with a ready message naming the rabbit or
  pair, its price and its link.

### Costs and profit (admin)

- The owner writes in what is spent: feed, vet or other, with the day.
- **Profit** is the sold orders less the costs of the same month or year.

### Care to-do list (admin)

- **Two kinds of task:** room tasks (for all rabbits, for example cleaning
  the room) and rabbit tasks (one rabbit, for example nail trim, scabies
  check, grooming, play time).
- Rabbit tasks are for **pets** only. When a pet is put up for sale its tasks
  rest, and come back if it becomes a pet again.
- Each task repeats every N days (7, 10, 15, 30, or any number).
- **Done** saves the date and an optional note. The next due date is the
  last done date plus N days.
- **Status, in this order on screen:** Overdue (red, always on top), Due
  today, Due soon (within 2 days), OK.
- Each rabbit keeps a full care history.
- **Reminders stay on the site.** A bell in the admin shows the count of
  overdue and due-today tasks, with the list. No email, SMS or Telegram.
- "Today" is the Asia/Karachi day, never the server's day.

## Languages

The site ships in **English and Urdu**, with a switch in the header.

- **No user-facing text in code.** All text comes from
  `apps/web/src/messages/<locale>.json`. Both files keep the same keys.
- **Right to left ready.** Urdu is right to left. Layouts use start and end,
  never left and right (`ms-`, `pe-`, `text-start`, `start-0`).
- **Formats by locale.** Money, numbers and dates go through next-intl's
  formatter, never hand-built strings.
- **Data in two languages.** Text visitors read that is stored in the
  database (rabbit descriptions, blog posts) has an English and an Urdu
  field. English is required; Urdu falls back to English when empty.

## Loading states

A click or tap never looks dead.

- **Pages that wait for data get a skeleton** in the layout of the real
  content (`loading.tsx` or a Suspense fallback).
- **Buttons that send a request show a spinner** and are disabled until the
  answer comes back. The button keeps its width and label.

## Design tokens

- **Every visual value is a token:** colours, type sizes, spacing, radii,
  shadows, animation timing and easing, and layers (z-index).
- **A new value gets a token first,** then the component uses it.
- **One source:** `apps/web/src/styles/tokens.css`.

## Repo map

A pnpm workspace. Today it has one app.

| Path        | What                                              | Rules                                    | Deploys to               |
| ----------- | ------------------------------------------------- | ---------------------------------------- | ------------------------ |
| `apps/web/` | Shop and admin: Next.js, next-intl, Drizzle, Neon | [apps/web/AGENTS.md](apps/web/AGENTS.md) | Vercel (root `apps/web`) |

Root folders: `docs/` (roadmap, decisions, future work, launch checklist,
see [docs/README.md](docs/README.md)), `packages/` (shared code, none yet).

- **Root is tooling only:** workspace file, lockfile, Prettier, editor
  config. Nothing the app needs at run time lives there.
- **The app stands alone.** It has its own `package.json`, `tsconfig.json`,
  `.env.example` and README, and builds from its own folder.

## Commands

```bash
pnpm install          # whole workspace, from any folder
pnpm dev              # website on http://localhost:3002
pnpm format           # prettier on the whole repo
pnpm lint             # each app's lint
pnpm typecheck        # each app's typecheck
```

Use pnpm only; npm or yarn create a second lockfile.

## Git

- **Branch names:** `<type>/<short-name>`, for example `feat/pair-builder`.
- **Commit messages** follow [Conventional Commits](https://www.conventionalcommits.org):
  `<type>(<scope>): <summary>`
  - Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `chore`, `ci`,
    `build`.
  - Scopes: `shop`, `pairs`, `orders`, `blog`, `care`, `admin`, `db`, `i18n`,
    or `web` for site-wide changes.
  - Summary: lowercase, imperative ("add", not "added"), no full stop, under
    72 characters.
- **No AI attribution.** No `Co-Authored-By` trailers for AI tools and no
  "Generated with ..." lines.

### Rules for AI agents

- **Replies are short, simple and direct.** Answer first, then stop. Plain
  everyday words. Lists and tables over paragraphs. No preamble, no recap.
  Security warnings and questions that need an answer stay complete.
- Don't stage, commit, push or open a PR unless told to. "Write a commit
  message" means show the message.
- Never create, switch or rename a branch; the user does that.
- Ask before running `pnpm install`, `pnpm dev`, `pnpm build` or any
  database migration.

## Working rules

These apply to everyone, people and agents.

- **Fix what was asked, with the smallest diff that solves it.** List other
  problems at the end of your report. Don't fix them.
- **No drive-by changes:** no refactors, renames for taste, or reformatting
  of lines you didn't change.
- **No backward compatibility before launch.** When something is replaced,
  remove the old one in the same change.
- **If a request has two reasonable meanings, ask one short question** before
  starting.
- **No bare `TODO`.** Do it now, or add it to `docs/future-work.md`.
- **Ask before adding, removing or upgrading a dependency.**
- **Don't hand-edit generated files** (`.next/`, `next-env.d.ts`, lockfiles,
  `apps/web/drizzle/` migrations once made).
- **Never read, print or commit secrets** (`.env*`). Refer to them by
  variable name.
- **No stray files.** Planning notes, scratch scripts and test output don't
  get committed.
- **Comments say why, in one short line.** No names of people, no ticket
  numbers in code.
- **Check future work.** Before building in an area, read its items in
  `docs/future-work.md`. Remove an item when it is done; add one when a
  change leaves one.
- **Record launch work.** Anything that must be done before real visitors
  arrive (a placeholder number, a test setting) goes in
  `docs/launch-checklist.md` in the same change.
- **Check once, before the commit.** Run lint, typecheck and format before a
  commit, not after every small task. Report failures as they are.
