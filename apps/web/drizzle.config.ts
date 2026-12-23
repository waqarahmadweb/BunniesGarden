import { defineConfig } from 'drizzle-kit';

// The commands read DATABASE_URL from .env.local or .env, like the app does.
// A missing file is fine: then the shell's environment is used (Vercel).
for (const file of ['.env.local', '.env']) {
  try {
    process.loadEnvFile(file);
  } catch {
    // Not there: try the next one.
  }
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
