import { site } from '@/config/site';
import { filePalette } from './logo';

// The site as an app on a phone or computer: one for the shop, one for the
// owner's admin. Browsers read this list to offer "install".
export type WebApp = 'shop' | 'admin';

export const webAppName: Record<WebApp, { name: string; short: string }> = {
  shop: { name: site.name, short: site.name },
  admin: { name: `${site.name} Admin`, short: 'Garden Admin' },
};

export const iconFiles = (['shop', 'admin'] as const).flatMap((app) => [
  { app, file: `${app}-192.png`, size: 192, maskable: false },
  { app, file: `${app}-512.png`, size: 512, maskable: false },
  // Android cuts this one to its own shape, so it fills the whole square.
  { app, file: `${app}-maskable.png`, size: 512, maskable: true },
]);

export function webManifest(app: WebApp) {
  return Response.json(
    {
      // Different ids let both live side by side on the owner's phone.
      id: `/?app=${app}`,
      name: webAppName[app].name,
      short_name: webAppName[app].short,
      // The language is picked as on any visit.
      start_url: app === 'admin' ? '/admin/overview' : '/',
      scope: '/',
      display: 'standalone',
      background_color: filePalette.ground,
      theme_color: '#ffffff',
      icons: iconFiles
        .filter((icon) => icon.app === app)
        .map((icon) => ({
          src: `/app-icons/${icon.file}`,
          sizes: `${icon.size}x${icon.size}`,
          type: 'image/png',
          purpose: icon.maskable ? 'maskable' : 'any',
        })),
    },
    { headers: { 'content-type': 'application/manifest+json' } },
  );
}
