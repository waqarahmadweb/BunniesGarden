import { sql } from 'drizzle-orm';
import { connection } from 'next/server';
import { serverEnvNames } from '@/config/server-env';
import { db } from '@/db';
import { auth } from '@/lib/auth';
import { cloudinaryWorks } from '@/lib/cloudinary';

// Is everything connected? Answers yes/no per service and names any missing
// setting, never a value, so it is safe to open on the live site.
export async function GET() {
  await connection();
  const missing = serverEnvNames.filter((name) => !process.env[name]);

  const check = async (test: () => Promise<unknown>) => {
    try {
      return (await test()) !== false;
    } catch {
      return false;
    }
  };

  const [database, cloudinary, signIn] = await Promise.all([
    check(() => db().execute(sql`select 1`)),
    check(() => cloudinaryWorks()),
    check(async () => auth().options.secret.length > 0),
  ]);

  const ok = database && cloudinary && signIn && missing.length === 0;
  return Response.json(
    { ok, database, cloudinary, signIn, missing },
    { status: ok ? 200 : 503 },
  );
}
