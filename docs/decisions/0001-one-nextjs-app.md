# 0001: One Next.js app for shop and admin

**Status:** Accepted

## Decision

The shop and the admin are one Next.js app in `apps/web/`. It talks to the
database itself, through server code only. There is no separate API server.

## Why

- One user in the admin and a small shop: a separate API adds work and a
  second host for no gain.
- A free API host sleeps when idle, so the first visit would be slow.

## Rules that follow

- Only server code (Server Components, Server Actions, route handlers) touches
  the database and secrets. Client components never import from `src/db/`.
- The workspace layout (`apps/`) stays, so a mobile app or an API can join
  later without moving files.
