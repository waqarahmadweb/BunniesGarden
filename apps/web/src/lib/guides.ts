// Care guide rules, as plain functions.

// A YouTube video id from a link of any common form (watch, youtu.be,
// shorts, embed) or the bare 11-letter id. Null when it isn't one.
export function youtubeId(input: string): string | null {
  const value = input.trim();
  if (/^[\w-]{11}$/.test(value)) return value;
  const match = value.match(
    /^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#/].*)?$/,
  );
  return match ? match[1] : null;
}
