'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { CheckIcon, ShareIcon } from '@/components/ui/icons';
import { getPathname } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

// Opens the phone's own share list (WhatsApp, Facebook...), or copies the
// link where there is none. With a `path` it copies the link to that page
// instead of this one.
export function ShareButton({
  title,
  path,
  className,
}: {
  title: string;
  path?: string;
  className?: string;
}) {
  const t = useTranslations('Share');
  const locale = useLocale();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    // Without "?pick=..." and the like: only the page itself.
    const url =
      window.location.origin +
      (path ? getPathname({ href: path, locale }) : window.location.pathname);
    try {
      if (navigator.share && !path)
        return await navigator.share({ title, url });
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
      className={cn(
        'inline-flex items-center gap-2 rounded-full bg-card px-5 py-2.5 text-body font-bold text-ink ring-1 ring-border transition duration-(--duration-fast) hover:-translate-y-0.5',
        className,
      )}
    >
      {copied ? (
        <CheckIcon className="size-4" />
      ) : (
        <ShareIcon className="size-4" />
      )}
      <span aria-live="polite">
        {copied ? t('copied') : path ? t('copy') : t('share')}
      </span>
    </button>
  );
}
