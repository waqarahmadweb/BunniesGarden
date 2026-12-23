// Env vars the app reads, in one place. Secrets (DATABASE_URL and the
// others in .env.example) are read only in server code.
export const env = {
  NEXT_PUBLIC_SITE_URL:
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};
