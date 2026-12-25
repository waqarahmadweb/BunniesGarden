'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { deleteCost } from '@/app/[locale]/admin/(panel)/costs/actions';
import { SpinnerIcon } from '@/components/ui/icons';
import type { Cost } from '@/lib/admin/costs';

function SureButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-error px-5 text-small font-bold text-white disabled:opacity-60"
    >
      {pending && <SpinnerIcon className="size-4" />}
      {label}
    </button>
  );
}

// One cost, with a delete button that asks once more.
export function CostRow({ cost }: { cost: Cost }) {
  const t = useTranslations('Admin.costs');
  const format = useFormatter();
  const [asking, setAsking] = useState(false);

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg bg-card px-4 py-3 shadow-card">
      <div className="min-w-0 flex-1 basis-40">
        <p className="text-body font-bold">{t(`kinds.${cost.kind}`)}</p>
        <p className="text-small text-muted wrap-anywhere">
          {format.dateTime(new Date(cost.spentOn), 'long')}
          {cost.note && (
            <>
              {' · '}
              <bdi>{cost.note}</bdi>
            </>
          )}
        </p>
      </div>
      <p className="font-display text-body font-bold">
        {format.number(cost.amount, 'money')}
      </p>
      {asking ? (
        <form action={deleteCost} className="flex flex-wrap gap-2">
          <input type="hidden" name="id" value={cost.id} />
          <SureButton label={t('removeSure')} />
          <button
            type="button"
            onClick={() => setAsking(false)}
            className="min-h-11 rounded-full px-4 text-small font-bold"
          >
            {t('keep')}
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAsking(true)}
          className="min-h-11 rounded-full bg-error-soft px-5 text-small font-bold text-error"
        >
          {t('remove')}
        </button>
      )}
    </li>
  );
}
