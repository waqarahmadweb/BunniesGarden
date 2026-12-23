// Makes a photo small before it is uploaded, in the browser: at most 2400
// pixels on its long side, as a JPEG. A 12 MB phone photo ends up well under
// 1 MB and still looks sharp full screen.
const longSide = 2400;

export async function shrinkImage(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    // Turns the picture the way the phone held it.
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // Most browsers can't open iPhone HEIC files. Cloudinary can.
    return file;
  }
  const scale = Math.min(1, longSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) return file;
  // JPEG has no see-through parts: they would turn black.
  context.fillStyle = 'white';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const small = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85),
  );
  // Already small files can grow when saved again: keep the smaller one.
  return small && (scale < 1 || small.size < file.size) ? small : file;
}
