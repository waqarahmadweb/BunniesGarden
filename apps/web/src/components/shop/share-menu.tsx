'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import {
  ChatIcon,
  CheckIcon,
  CopyIcon,
  MoreIcon,
  ShareIcon,
} from '@/components/ui/icons';
import { useDismiss } from '@/components/ui/use-dismiss';
import { cn } from '@/lib/cn';
import { whatsappLink } from '@/lib/whatsapp';

// The page that is open now, without "?pick=..." and the like. Read only
// after a tap, so never on the server.
const thisPage = () => ({
  title: document.title,
  url: window.location.origin + window.location.pathname,
});

// What the panel offers: the link itself, WhatsApp, and the phone's own list.
function SharePanel() {
  const t = useTranslations('Share');
  const [page] = useState(thisPage);
  const [copied, setCopied] = useState(false);
  const link = useRef<HTMLInputElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(page.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Copying is not allowed here: the link is marked, ready to copy by hand.
      link.current?.select();
    }
  };
  const row =
    'flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-body font-bold';

  return (
    <div
      id="share-menu"
      className="absolute end-4 top-full mt-3 flex w-popover flex-col gap-3 rounded-xl bg-card p-4 shadow-pop ring-1 ring-border motion-safe:animate-pop sm:end-6"
    >
      <p className="font-display text-h3">{t('page')}</p>
      <input
        ref={link}
        readOnly
        dir="ltr"
        aria-label={t('link')}
        value={page.url}
        onFocus={(event) => event.target.select()}
        className="w-full rounded-lg border-2 border-field bg-canvas px-3 py-2 text-body"
      />
      <button
        type="button"
        onClick={copy}
        className={cn(row, 'bg-brand text-white')}
      >
        {copied ? (
          <CheckIcon className="size-5" />
        ) : (
          <CopyIcon className="size-5" />
        )}
        <span aria-live="polite">{copied ? t('copied') : t('copyLink')}</span>
      </button>
      <a
        href={whatsappLink('', `${page.title}\n${page.url}`)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(row, 'bg-whatsapp text-white')}
      >
        <ChatIcon className="size-5" />
        {t('whatsapp')}
      </a>
      {'share' in navigator && (
        <button
          type="button"
          // Closed without sharing: nothing to do.
          onClick={() => navigator.share(page).catch(() => undefined)}
          className={cn(row, 'bg-chip')}
        >
          <MoreIcon className="size-5" />
          {t('more')}
        </button>
      )}
    </div>
  );
}

// The header's small share button, for the page that is open. Installed as an
// app, the site has no address bar to copy a link from.
export function ShareMenu({
  open,
  onToggle,
  onClose,
}: {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('Share');
  const box = useRef<HTMLDivElement>(null);
  useDismiss(box, open, onClose);

  return (
    <div ref={box}>
      <button
        type="button"
        onClick={onToggle}
        aria-label={t('page')}
        aria-expanded={open}
        aria-controls="share-menu"
        className="grid size-11 place-items-center rounded-full bg-chip text-ink transition-colors duration-(--duration-fast) hover:bg-meadow"
      >
        <ShareIcon className="size-5" />
      </button>
      {open && <SharePanel />}
    </div>
  );
}
