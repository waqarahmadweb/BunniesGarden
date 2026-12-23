import { isVideoUrl, videoStill } from './video';

// Photos are resized by Cloudinary itself: each size the page asks for
// becomes a Cloudinary address with the width, best format and quality.
// Anything else is used as it is.
export default function imageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  // A video shows as a still, so covers and small pictures need no special case.
  if (isVideoUrl(src)) return videoStill(src, width);
  const marker = '/image/upload/';
  if (!src.includes('res.cloudinary.com') || !src.includes(marker)) return src;
  const options = `f_auto,q_${quality ?? 'auto'},c_limit,w_${width}`;
  return src.replace(marker, `${marker}${options}/`);
}
