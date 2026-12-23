import { ImageResponse } from 'next/og';
import { filePalette, logoDataUri } from '@/lib/logo';

// The phone home-screen icon: phones want a square picture, not a vector.
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: filePalette.ground,
      }}
    >
      {/* Generated pictures can't use next/image. */}
      {/* oxlint-disable-next-line next/no-img-element */}
      <img src={logoDataUri()} width={180} height={180} alt="" />
    </div>,
    size,
  );
}
