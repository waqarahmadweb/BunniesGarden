'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  markTold,
  removeWaiting,
} from '@/app/[locale]/admin/(panel)/waiting/actions';
import { ChatIcon, SpinnerIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import type { Waiting } from '@/lib/admin/waiting';
import { cn } from '@/lib/cn';
import { toWhatsappNumber, whatsappLink } from '@/lib/whatsapp';

function Send({ label, className }: { label: string; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        'inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-small font-bold disabled:opacity-60',
        className,
      )}
    >
      {pending && <SpinnerIcon className="size-4" />}
      {label}
    </button>
  );
}

// One waiting buyer: what they want, whether it is here now, and a ready
// WhatsApp message.
export function WaitingRow({ alert }: { alert: Waiting }) {
  const t = useTranslations('Admin.waiting');
  const format = useFormatter();
  const [asking, setAsking] = useState(false);
  const chat = toWhatsappNumber(alert.phone);
  const breed = alert.breed || t('any');

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl bg-card p-4 shadow-card">
      <div className="min-w-0 flex-1 basis-48">
        <p className="font-display text-h3">{breed}</p>
        <p className="text-small text-muted">
          {alert.name} · <bdi dir="ltr">{alert.phone}</bdi> ·{' '}
          {format.dateTime(alert.createdAt, 'long')}
        </p>
        {!alert.answeredAt && alert.available > 0 && (
          <p className="mt-1 inline-block rounded-full bg-meadow px-3 py-0.5 text-tiny font-bold text-brand">
            {t('available', { count: alert.available })}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {chat && (
          <a
            href={whatsappLink(
              chat,
              alert.breed
                ? t('message', {
                    name: alert.name,
                    brand: site.name,
                    breed: alert.breed,
                  })
                : t('messageAny', { name: alert.name, brand: site.name }),
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-whatsapp px-5 text-small font-bold text-white"
          >
            <ChatIcon className="size-5" />
            {t('chat')}
          </a>
        )}
        {!alert.answeredAt && (
          <form action={markTold}>
            <input type="hidden" name="id" value={alert.id} />
            <Send label={t('told')} className="bg-brand text-white" />
          </form>
        )}
        {asking ? (
          <>
            <form action={removeWaiting}>
              <input type="hidden" name="id" value={alert.id} />
              <Send label={t('removeSure')} className="bg-error text-white" />
            </form>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className="min-h-11 rounded-full px-4 text-small font-bold"
            >
              {t('keep')}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="min-h-11 rounded-full bg-error-soft px-5 text-small font-bold text-error"
          >
            {t('remove')}
          </button>
        )}
      </div>
    </li>
  );
}
