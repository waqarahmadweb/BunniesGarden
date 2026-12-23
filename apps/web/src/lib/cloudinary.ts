import 'server-only';
import { serverEnv } from '@/config/server-env';

// Cloudinary account details from CLOUDINARY_URL
// (cloudinary://<key>:<secret>@<cloud name>).
export function cloudinaryAccount() {
  const url = new URL(serverEnv.CLOUDINARY_URL);
  return {
    cloudName: url.hostname,
    apiKey: decodeURIComponent(url.username),
    apiSecret: decodeURIComponent(url.password),
  };
}

// Whether Cloudinary accepts our key: its "ping" call answers "ok".
export async function cloudinaryWorks() {
  const { cloudName, apiKey, apiSecret } = cloudinaryAccount();
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/ping`,
    {
      headers: { Authorization: `Basic ${btoa(`${apiKey}:${apiSecret}`)}` },
      cache: 'no-store',
    },
  );
  return response.ok;
}
