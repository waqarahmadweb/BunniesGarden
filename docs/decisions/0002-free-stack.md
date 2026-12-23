# 0002: Free stack

**Status:** Accepted

| Part        | Pick                           | Why                                   |
| ----------- | ------------------------------ | ------------------------------------- |
| Code        | GitHub                         | Free, and Vercel deploys from it      |
| Hosting     | Vercel, free `*.vercel.app`    | Made for Next.js                      |
| Database    | Neon (Postgres) with Drizzle   | Free plan doesn't pause the project   |
| Images      | Cloudinary                     | Resizes and serves photos, free plan  |
| Videos      | YouTube embeds                 | No storage cost                       |
| Admin login | Better Auth, one owner account | Runs inside the app, no extra service |

## Notes

- Vercel's free plan is for non-commercial use. See
  [future-work.md](../future-work.md).
- Supabase was the other database choice. Its free projects pause after a
  week without use, so Neon won.
