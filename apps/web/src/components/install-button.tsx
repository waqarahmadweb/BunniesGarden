'use client';

import { useTranslations } from 'next-intl';
import { useSyncExternalStore } from 'react';
import { InstallIcon } from '@/components/ui/icons';

function subscribe(change: () => void) {
  window.addEventListener('installchange', change);
  return () => window.removeEventListener('installchange', change);
}

// Installs the site as an app. Shows only where the browser can do it from a
// button, and not when it is installed already.
export function InstallButton({
  app,
  className,
}: {
  app: 'shop' | 'admin';
  className: string;
}) {
  const t = useTranslations('Install');
  const ready = useSyncExternalStore(
    subscribe,
    () =>
      window.installPrompt?.manifest.endsWith(`/${app}.webmanifest`) ?? false,
    () => false,
  );
  if (!ready) return null;

  const install = async () => {
    const prompt = window.installPrompt;
    // One question can be asked once only.
    window.installPrompt = null;
    window.dispatchEvent(new Event('installchange'));
    await prompt?.event.prompt();
  };

  return (
    <button type="button" onClick={install} className={className}>
      <InstallIcon className="size-5 shrink-0" />
      {t(app)}
    </button>
  );
}
