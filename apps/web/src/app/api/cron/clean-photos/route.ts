import { cleanPhotos } from '@/lib/admin/clean-photos';
import { forgetOldTries } from '@/lib/limit';

// Runs once a day (vercel.json). Vercel sends CRON_SECRET with it; without
// the right one, or with none set, nothing happens.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`)
    return new Response('Not allowed', { status: 401 });

  // Only the live site deletes. A copy with a test database knows nothing of
  // the real rabbits, and would see all their photos as unused.
  const dryRun = process.env.VERCEL_ENV !== 'production';
  const result = await cleanPhotos(dryRun);
  if (!dryRun) await forgetOldTries();
  return Response.json({ dryRun, ...result });
}
