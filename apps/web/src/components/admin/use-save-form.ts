'use client';

import { useTranslations } from 'next-intl';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { translationsDone } from '@/lib/translate';

// Everything in the form as one text, to see whether anything changed. Not the
// "...Was" fields: they hold what was saved, not what the owner typed.
const contents = (data: FormData) =>
  new URLSearchParams(
    [...data]
      .filter(([key]) => !key.endsWith('Was'))
      .map(([key, value]) => [key, String(value)]),
  ).toString();

// useActionState for the admin's bigger forms. Sent by hand, because a plain
// form action empties the fields after each answer, also when the answer is
// "please fix this". Asks before leaving the page with unsaved changes.
export function useSaveForm<State extends { saved: number }>(
  action: (state: State, data: FormData) => Promise<State>,
  initial: State,
) {
  const t = useTranslations('Admin');
  const warning = t('unsaved');
  const [state, dispatch, pending] = useActionState<State, FormData>(
    action,
    // Our states are plain objects, never promises.
    initial as Awaited<State>,
  );
  const [waiting, setWaiting] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  // The form as last saved, and as last sent.
  const saved = useRef<string | null>(null);
  const sent = useRef<string | null>(null);

  useEffect(() => {
    if (state.saved > 0) saved.current = sent.current;
  }, [state.saved]);

  useEffect(() => {
    const form = ref.current;
    if (!form) return;
    saved.current ??= contents(new FormData(form));
    const isDirty = () => contents(new FormData(form)) !== saved.current;
    const onUnload = (event: BeforeUnloadEvent) => {
      if (isDirty()) event.preventDefault();
    };
    // Links inside the site don't unload the page, so they are asked here,
    // before the router sees the click.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.('a[href]');
      if (
        !link ||
        (link.getAttribute('target') ?? '_self') !== '_self' ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !isDirty()
      )
        return;
      // The browser's own question: it can't be missed.
      // oxlint-disable-next-line no-alert
      if (window.confirm(warning)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [warning]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setWaiting(true);
    await translationsDone();
    setWaiting(false);
    const data = new FormData(form);
    sent.current = contents(data);
    startTransition(() => dispatch(data));
  };

  return [
    state as State,
    { ref, onSubmit, noValidate: true },
    pending || waiting,
  ] as const;
}

// The id a new rabbit, pair or litter will get, known early so its photos can
// be uploaded before it is saved. Next.js keeps a page you left alive in the
// background; a new id then gives the next visit an empty form.
export function useNewId(first: string) {
  const [id, setId] = useState(first);
  useEffect(() => () => setId(crypto.randomUUID()), []);
  return id;
}
