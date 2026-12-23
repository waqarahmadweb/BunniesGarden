import 'server-only';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { serverEnv } from '@/config/server-env';
import * as schema from './schema';

function connect() {
  return drizzle(neon(serverEnv.DATABASE_URL), { schema });
}

let client: ReturnType<typeof connect> | undefined;

// The database, connected on first use. Neon's HTTP driver: one request per
// query, no open connections to manage on Vercel.
export function db() {
  client ??= connect();
  return client;
}
