import 'server-only';

// Secrets and server settings, read only on the server. Each is checked
// when first used, so pages that don't need it still build without it.
function required(name: 'DATABASE_URL' | 'BETTER_AUTH_SECRET' | 'ADMIN_EMAIL') {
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
};
