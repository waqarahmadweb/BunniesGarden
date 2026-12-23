# Bunnies Garden web

The public shop and the admin, in one Next.js app. It lives in `apps/web/`
of the Bunnies Garden workspace ([root README](../../README.md)). Commands
below run from this folder.

**Start with [AGENTS.md](AGENTS.md)**: the stack, folder layout, rules and
where to change the brand, colours, fonts and text.

## Getting started

Needs Node.js 24 and pnpm 12.

```bash
pnpm install                  # from any folder; installs the whole workspace
cp .env.example .env.local    # then fill in the values
pnpm dev                      # http://localhost:3000
```

## Deploy to Vercel

1. Import the GitHub repo in Vercel.
2. Set **Root Directory** to `apps/web`.
3. Add the env vars from `.env.example` in the project settings.
