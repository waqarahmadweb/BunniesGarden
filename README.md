# Bunnies Garden

A rabbit shop and care app: a public shop where visitors buy single rabbits
and pairs, and an admin with a care to-do list for the rabbits at home.

**Start with [AGENTS.md](AGENTS.md)**: what it is, the product rules, and how
work is done here.

| Path                                        | What                                  |
| ------------------------------------------- | ------------------------------------- |
| [apps/web/](apps/web/README.md)             | The website: shop and admin (Next.js) |
| [docs/roadmap.md](docs/roadmap.md)          | Features and build order              |
| [docs/decisions/](docs/decisions/README.md) | Decisions and why                     |

## Getting started

Needs Node.js 24 and pnpm 12.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local
pnpm dev                      # http://localhost:3002
```
