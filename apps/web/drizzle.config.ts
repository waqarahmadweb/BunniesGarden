import { defineConfig } from 'drizzle-kit';

// The commands read DATABASE_URL from .env.local, like the app does.
try {
  process.loadEnvFile('.env.local');
} catch {
  // No file: rely on the shell's environment (CI, Vercel).
}

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
});
