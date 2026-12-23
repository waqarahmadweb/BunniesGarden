import { webManifest } from '@/lib/web-app';

export function GET() {
  return webManifest('admin');
}
