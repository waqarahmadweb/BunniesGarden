// English to Urdu with MyMemory: free, no account and no key. Called from the
// owner's browser, because its daily limit counts per internet address and our
// server shares its address with other sites. Only text meant for the shop is
// sent.
const endpoint = 'https://api.mymemory.translated.net/get';
// The service takes 500 bytes at a time.
const maxChunk = 450;

// Cuts a line into pieces that fit, at sentence ends where possible.
function pieces(line: string): string[] {
  const list: string[] = [];
  let current = '';
  for (const part of line.match(/[^.!?]+[.!?]*\s*|[.!?]+\s*/g) ?? [line]) {
    for (const word of part.length > maxChunk
      ? part.split(/(?<=\s)/)
      : [part]) {
      if (current && (current + word).length > maxChunk) {
        list.push(current.trim());
        current = '';
      }
      current += word;
    }
  }
  if (current.trim()) list.push(current.trim());
  return list;
}

async function translatePiece(text: string): Promise<string> {
  const query = new URLSearchParams({ q: text, langpair: 'en|ur' });
  const response = await fetch(`${endpoint}?${query}`, {
    signal: AbortSignal.timeout(8000),
  });
  const result = (await response.json()) as {
    responseStatus?: number | string;
    responseData?: { translatedText?: string };
  };
  const translated = result.responseData?.translatedText;
  // Past the daily limit it answers with a warning instead of a translation.
  if (
    Number(result.responseStatus) !== 200 ||
    !translated ||
    translated.startsWith('MYMEMORY WARNING')
  ) {
    throw new Error('Translation failed');
  }
  // It writes some signs as HTML codes ("&#39;"): read them back as text.
  return (
    new DOMParser().parseFromString(translated, 'text/html').body.textContent ??
    ''
  );
}

export async function translateToUrdu(text: string): Promise<string> {
  const lines = await Promise.all(
    text
      .split('\n')
      .map(async (line) =>
        line.trim()
          ? (await Promise.all(pieces(line.trim()).map(translatePiece))).join(
              ' ',
            )
          : '',
      ),
  );
  return lines.join('\n');
}

// Translations still on their way. A form waits for them before it sends, so
// Urdu that was about to arrive is saved too.
const running = new Set<Promise<unknown>>();
export function trackTranslation<T>(work: Promise<T>): Promise<T> {
  running.add(work);
  const done = () => running.delete(work);
  work.then(done, done);
  return work;
}
export const translationsDone = () => Promise.allSettled(running);
