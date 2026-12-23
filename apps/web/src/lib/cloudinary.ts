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

// Cloudinary's request signature: the parameters in name order, joined as
// "a=1&b=2", with the secret on the end, as a SHA-1 hex string.
export async function signParams(params: Record<string, string | number>) {
  const { apiSecret } = cloudinaryAccount();
  const text =
    Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join('&') + apiSecret;
  const digest = await crypto.subtle.digest(
    'SHA-1',
    new TextEncoder().encode(text),
  );
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

// Deletes a photo from Cloudinary. A photo already gone counts as done.
export async function destroyPhoto(publicId: string) {
  const { cloudName, apiKey } = cloudinaryAccount();
  const timestamp = Math.floor(Date.now() / 1000);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature: await signParams({ public_id: publicId, timestamp }),
  });
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
    {
      method: 'POST',
      body,
    },
  );
  return response.ok;
}
