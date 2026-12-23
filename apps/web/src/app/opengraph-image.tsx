import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { site } from '@/config/site';
import { filePalette, logoDataUri } from '@/lib/logo';

// The picture a shared link shows on WhatsApp, Facebook and the rest, for
// pages without their own photo. Made once, when the site is built.
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = site.name;

// Image files can't read CSS: ink and the chip colours copy tokens.css.
const ink = '#1f2420';
const chips = ['#e2edf8', '#fbe4dc', '#f8edc8'];

// The brand display face (Baloo 2), fetched as a font file the image maker
// can read. Without it the picture still works, in the default face.
async function displayFont(text: string) {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Baloo+2:wght@700&text=${encodeURIComponent(text)}`,
      )
    ).text();
    const url = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
    )?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function OpenGraphImage() {
  const t = await getTranslations({ locale: 'en', namespace: 'Metadata' });
  const tHeader = await getTranslations({ locale: 'en', namespace: 'Header' });
  const tagline = t('shareTagline');
  const labels = [tHeader('rabbits'), tHeader('pairs'), tHeader('guides')];
  const font = await displayFont(site.name + tagline + labels.join(''));
  const display = font ? 'Baloo' : undefined;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 56,
        padding: '0 80px',
        background: filePalette.ground,
        color: ink,
      }}
    >
      {/* Generated pictures can't use next/image. */}
      {/* oxlint-disable-next-line next/no-img-element */}
      <img src={logoDataUri()} width={300} height={300} alt="" />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          width: 684,
        }}
      >
        <div
          style={{
            fontFamily: display,
            fontSize: 96,
            lineHeight: 1,
            color: filePalette.rabbit,
          }}
        >
          {site.name}
        </div>
        <div style={{ fontFamily: display, fontSize: 42, lineHeight: 1.25 }}>
          {tagline}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
          {labels.map((label, index) => (
            <div
              key={label}
              style={{
                fontFamily: display,
                fontSize: 30,
                padding: '10px 28px',
                borderRadius: 999,
                background: chips[index],
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: font ? [{ name: 'Baloo', data: font, weight: 700 }] : undefined,
    },
  );
}
