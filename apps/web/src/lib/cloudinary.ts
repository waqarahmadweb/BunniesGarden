import 'server-only';
import { cacheLife } from 'next/cache';
import { serverEnv } from '@/config/server-env';
import type { Photo } from '@/db/schema';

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

// Whether Cloudinary accepts our key: its "ping" call answers "ok". Asked at
// most about once a minute, however often the public health page is opened:
// each call counts toward Cloudinary's hourly limit.
export async function cloudinaryWorks() {
  'use cache: remote';
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });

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

// Deletes a photo from Cloudinary. A photo already gone counts as done. When
// Cloudinary can't be reached it answers false and never throws, so the change
// around it still goes through; the daily clean-up deletes the file later.
export async function destroyPhoto(photo: Photo) {
  if (!photo.publicId) return;
  const publicId = photo.publicId;
  const { cloudName, apiKey } = cloudinaryAccount();
  const timestamp = Math.floor(Date.now() / 1000);
  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature: await signParams({ public_id: publicId, timestamp }),
  });
  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${photo.video ? 'video' : 'image'}/destroy`,
    {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(10_000),
    },
  ).catch(() => null);
  return response?.ok ?? false;
}

type Used = { usage?: number; limit?: number; used_percent?: number };

// How much of the Cloudinary plan the photos and videos use. Null when it
// can't be read.
export async function cloudinaryUsage() {
  try {
    const { cloudName, apiKey, apiSecret } = cloudinaryAccount();
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/usage`,
      {
        headers: { Authorization: `Basic ${btoa(`${apiKey}:${apiSecret}`)}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(20_000),
      },
    );
    if (!response.ok) return null;
    const usage = (await response.json()) as {
      credits?: Used;
      storage?: Used;
      bandwidth?: Used;
    };
    return {
      // Only plans that count in credits have these.
      credits: usage.credits?.usage ?? null,
      limit: usage.credits?.limit ?? null,
      storageBytes: usage.storage?.usage ?? 0,
      bandwidthBytes: usage.bandwidth?.usage ?? 0,
    };
  } catch {
    return null;
  }
}
