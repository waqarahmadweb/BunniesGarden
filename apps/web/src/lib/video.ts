// Videos live on Cloudinary, which also makes a smaller copy that plays on
// every phone. It is made right after the upload (the photos action asks for
// it), so its address must match this exactly.
export const videoCopy = 'c_limit,q_auto,vc_h264,w_1280';
const marker = '/video/upload/';

export const isVideoUrl = (src: string) => src.includes(marker);

// The addresses to play, best first: the small copy, then the file as it was
// uploaded, for the minute the copy is still being made.
export function videoSources(src: string) {
  const small = src
    .replace(marker, `${marker}${videoCopy}/`)
    .replace(/\.\w+$/, '.mp4');
  return [small, src];
}

// A still from the start of the video, as a picture.
export function videoStill(src: string, width: number) {
  return src
    .replace(marker, `${marker}so_0,f_jpg,q_auto,c_limit,w_${width}/`)
    .replace(/\.\w+$/, '.jpg');
}
