# Launch checklist

Everything here must be done before real visitors arrive. Add an item in the
same change that leaves it.

- [x] Real WhatsApp number (admin, Settings)
- [ ] Real site address in `NEXT_PUBLIC_SITE_URL` on Vercel
- [ ] Every English text has its Urdu text in `ur.json`, checked by a reader
- [ ] **Admin password changed from the short starter password** to a strong one only the owner knows
- [x] Order form saves each order for the admin
- [ ] `CRON_SECRET` set on Vercel (any long random text), so the daily clean-up of unused photos runs
- [ ] `ANALYTICS_TOKEN` and `ANALYTICS_PROJECT_ID` set on Vercel, so the admin shows the visitors
- [ ] Delivery text written in the admin, Settings
- [ ] Privacy page read and agreed by the owner
- [ ] Health facts ticked and real photos added for each rabbit
- [ ] Social links and city set in the admin, Settings
- [x] Real logo in place of the rabbit emoji in the header and footer
- [x] `DATABASE_URL`, `BETTER_AUTH_SECRET` and `ADMIN_EMAIL` set on Vercel (production values, not the local ones)
- [x] Migrations applied to the production database (`pnpm db:migrate`)
