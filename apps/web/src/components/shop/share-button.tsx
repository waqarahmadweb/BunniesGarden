'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { CheckIcon, ShareIcon } from '@/components/ui/icons';

// Opens the phone's own share list (WhatsApp, Facebook...), or copies the
// link where there is none.
export function ShareButton({ title }: { title: string }) {
  const t = useTranslations('Share');
  const [copied, setCopied] = useState(false);

  const share = async () => {
    // Without "?pick=..." and the like: only the page itself.
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share) return await navigator.share({ title, url });
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Closed without sharing: nothing to do.
    }
  };

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-body font-bold text-ink ring-1 ring-border transition duration-(--duration-fast) hover:-translate-y-0.5"
    >
      {copied ? (
        <CheckIcon className="size-4" />
      ) : (
        <ShareIcon className="size-4" />
      )}
      <span aria-live="polite">{copied ? t('copied') : t('share')}</span>
    </button>
  );
}
