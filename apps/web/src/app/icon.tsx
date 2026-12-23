import { filePalette, logoSvg } from '@/lib/logo';

// The browser tab icon: the logo mark, drawn as a vector so it stays sharp.
export const contentType = 'image/svg+xml';

export default function Icon() {
  return new Response(logoSvg(filePalette), {
    headers: { 'content-type': contentType },
  });
}
