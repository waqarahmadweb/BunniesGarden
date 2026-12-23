# Launch checklist

Everything here must be done before real visitors arrive. Add an item in the
same change that leaves it.

- [x] Real WhatsApp number (admin, Settings)
- [ ] Real site address in `NEXT_PUBLIC_SITE_URL` on Vercel
- [ ] Every English text has its Urdu text in `ur.json`, checked by a reader
- [ ] **Admin password changed from the short starter password** to a strong one only the owner knows
- [ ] Order form saves each order for the admin (today it only builds a WhatsApp message)
- [ ] Social links and city set in the admin, Settings
- [ ] Real logo in place of the rabbit emoji in the header and footer
- [ ] `DATABASE_URL`, `BETTER_AUTH_SECRET` and `ADMIN_EMAIL` set on Vercel (production values, not the local ones)
- [ ] Migrations applied to the production database (`pnpm db:migrate`)
