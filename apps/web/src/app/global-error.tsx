'use client';

// Last resort when the root layout itself fails, so translations and styles
// may be missing: plain English, inline styles.
export default function GlobalError() {
  return (
    <html lang="en">
      <body
        style={{ fontFamily: 'system-ui, sans-serif', padding: '4rem 1.5rem' }}
      >
        <h1>Something went wrong</h1>
        <p>Please refresh the page or come back in a few minutes.</p>
      </body>
    </html>
  );
}
