'use client';

import { useLocale } from 'next-intl';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { SpinnerIcon, TrashIcon } from '@/components/ui/icons';

function SureButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-full bg-error px-6 py-3 text-body font-bold text-white disabled:opacity-80"
    >
      {pending && <SpinnerIcon className="size-5" />}
      {label}
    </button>
  );
}

// A delete button that asks once more, since what it removes goes for good.
// The action gets the id and the language to come back in.
export function ConfirmDelete({
  id,
  action,
  labels,
}: {
  id: string;
  action: (data: FormData) => Promise<void>;
  labels: { open: string; text: string; sure: string; cancel: string };
}) {
  const locale = useLocale();
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-error bg-card px-6 py-3 text-body font-bold text-error transition-colors duration-(--duration-fast) hover:bg-error-soft sm:w-auto sm:self-start"
      >
        <TrashIcon className="size-5" />
        {labels.open}
      </button>
    );
  }
  return (
    <form
      action={action}
      className="flex flex-wrap items-center gap-3 rounded-xl bg-error-soft p-4 motion-safe:animate-pop"
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="locale" value={locale} />
      <p className="w-full text-body font-bold text-error">{labels.text}</p>
      <SureButton label={labels.sure} />
      <button
        type="button"
        onClick={() => setAsking(false)}
        className="rounded-full bg-card px-6 py-3 text-body font-bold"
      >
        {labels.cancel}
      </button>
    </form>
  );
}
