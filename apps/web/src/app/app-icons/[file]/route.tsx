import { ImageResponse } from 'next/og';
import { adminPalette, filePalette, logoDataUri } from '@/lib/logo';
import { iconFiles } from '@/lib/web-app';

// The app icons as PNG pictures, drawn from the logo. The admin's has the
// colours the other way round, so the two are easy to tell apart.
export function generateStaticParams() {
  return iconFiles.map(({ file }) => ({ file }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const icon = iconFiles.find((item) => item.file === file);
  if (!icon) return new Response('Not found', { status: 404 });
  const palette = icon.app === 'admin' ? adminPalette : filePalette;
  // Room around the rabbit, for phones that cut the icon to a circle.
  const drawing = icon.maskable ? icon.size * 0.8 : icon.size;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...(icon.maskable && { background: palette.ground }),
      }}
    >
      {/* Generated pictures can't use next/image. */}
      {/* oxlint-disable-next-line next/no-img-element */}
      <img src={logoDataUri(palette)} width={drawing} height={drawing} alt="" />
    </div>,
    { width: icon.size, height: icon.size },
  );
}
