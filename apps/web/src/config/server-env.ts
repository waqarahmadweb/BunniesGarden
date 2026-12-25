import 'server-only';

// Secrets and server settings, read only on the server. Each is checked
// when first used, so pages that don't need it still build without it.
export const serverEnvNames = [
  'DATABASE_URL',
  'BETTER_AUTH_SECRET',
  'ADMIN_EMAIL',
  'CLOUDINARY_URL',
] as const;

function required(name: (typeof serverEnvNames)[number]) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `${name} is not set. Add it to apps/web/.env.local (see .env.example).`,
    );
  }
  return value;
}

export const serverEnv = {
  get DATABASE_URL() {
    return required('DATABASE_URL');
  },
  get BETTER_AUTH_SECRET() {
    return required('BETTER_AUTH_SECRET');
  },
  // The one email allowed to create the admin account.
  get ADMIN_EMAIL() {
    return required('ADMIN_EMAIL').trim().toLowerCase();
  },
  // Photo uploads: cloudinary://<key>:<secret>@<cloud name>.
  get CLOUDINARY_URL() {
    return required('CLOUDINARY_URL');
  },
  // Visitor numbers in the admin, from Vercel. Optional: without the first
  // two, the page says what is missing.
  get ANALYTICS_TOKEN() {
    return process.env.ANALYTICS_TOKEN?.trim() || null;
  },
  get ANALYTICS_PROJECT_ID() {
    return process.env.ANALYTICS_PROJECT_ID?.trim() || null;
  },
  // Only when the project belongs to a Vercel team.
  get ANALYTICS_TEAM_ID() {
    return process.env.ANALYTICS_TEAM_ID?.trim() || null;
  },
};
