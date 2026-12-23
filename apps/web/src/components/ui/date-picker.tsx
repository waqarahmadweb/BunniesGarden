'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/cn';
import { inputClass } from './field';
import { CalendarIcon } from './icons';

// Days are "YYYY-MM-DD" text, counted in UTC so no time zone can shift them.
const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date) => date.toISOString().slice(0, 10);
const addDays = (day: string, count: number) => {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return toDay(date);
};
// The same day in another month, or that month's last day when it is shorter.
const addMonths = (day: string, count: number) => {
  const date = toDate(day);
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  const last = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0),
  ).getUTCDate();
  date.setUTCDate(Math.min(wanted, last));
  return toDay(date);
};

// A date field that opens a big, easy calendar: arrows and lists for the
// month and year, large days to tap, and "Today". The form gets the day as
// `name`. Works with the keyboard: arrows move by day and week, Page Up and
// Page Down by month, Escape closes.
export function DatePicker({
  id,
  name,
  today,
  defaultValue = '',
  min,
  max,
  optional = false,
  error,
  describedby,
}: {
  id: string;
  name: string;
  // The shop's day, worked out on the server.
  today: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  // Shows "Clear" to empty the field again.
  optional?: boolean;
  error?: string | null;
  describedby?: string;
}) {
  const t = useTranslations('Admin.date');
  const locale = useLocale();
  const format = useFormatter();
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  // The day the calendar stands on: its month is the one shown.
  const [focus, setFocus] = useState(defaultValue || today);
  const box = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  const allowed = (day: string) => (!min || day >= min) && (!max || day <= max);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  // A calendar that opens low on the screen scrolls itself into view.
  useEffect(() => {
    if (open) panel.current?.scrollIntoView({ block: 'nearest' });
  }, [open]);

  // Keyboard focus follows the day after opening and after arrow keys.
  useEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    box.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${focus}"]`)
      ?.focus();
  }, [open, focus]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };
  const choose = (day: string) => {
    setValue(day);
    close();
  };
  const toggle = () => {
    if (!open) {
      setFocus(value || (allowed(today) ? today : (max ?? min ?? today)));
      moveFocus.current = true;
    }
    setOpen(!open);
  };
  const step = (day: string) => {
    moveFocus.current = true;
    setFocus(day);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      return close();
    }
    // Only on a day: the month and year lists use the arrows themselves.
    if (!(event.target as HTMLElement).dataset.day) return;
    // In Urdu the week runs right to left, so left is the next day.
    const forward = locale === 'ur' ? -1 : 1;
    const moves: Record<string, () => string> = {
      ArrowRight: () => addDays(focus, forward),
      ArrowLeft: () => addDays(focus, -forward),
      ArrowDown: () => addDays(focus, 7),
      ArrowUp: () => addDays(focus, -7),
      PageDown: () => addMonths(focus, 1),
      PageUp: () => addMonths(focus, -1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    step(move());
  };

  const year = Number(focus.slice(0, 4));
  const month = Number(focus.slice(5, 7));
  const first = `${focus.slice(0, 8)}01`;
  // Weeks start on Monday.
  const blanks = (toDate(first).getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const thisYear = Number(today.slice(0, 4));
  const years = Array.from(
    { length: 13 },
    (_, at) => thisYear - 10 + at,
  ).filter(
    (option) =>
      option === year ||
      ((!min || option >= Number(min.slice(0, 4))) &&
        (!max || option <= Number(max.slice(0, 4)))),
  );
  const intl = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
  const selectClass =
    'min-w-0 rounded-full bg-chip px-3 py-2 text-body font-bold';

  const arrow = (by: -1 | 1, label: string) => (
    <button
      type="button"
      onClick={() => setFocus(addMonths(focus, by))}
      aria-label={label}
      className="grid size-10 shrink-0 place-items-center rounded-full bg-chip text-h3 hover:bg-meadow"
    >
      <span aria-hidden className="leading-none rtl:-scale-x-100">
        {by === 1 ? '›' : '‹'}
      </span>
    </button>
  );

  return (
    <div ref={box} className="relative" onKeyDown={onKeyDown}>
      <input type="hidden" name={name} value={value} />
      <button
        ref={button}
        id={id}
        type="button"
        onClick={toggle}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={describedby}
        className={cn(
          inputClass(error),
          'flex items-center justify-between gap-3 text-start',
        )}
      >
        <span className={cn(!value && 'text-muted')}>
          {value
            ? format.dateTime(toDate(value), {
                dateStyle: 'medium',
                timeZone: 'UTC',
              })
            : t('pick')}
        </span>
        <CalendarIcon className="size-5 shrink-0 text-brand" />
      </button>

      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label={t('pick')}
          className="absolute start-0 top-full z-(--z-popover) mt-2 flex w-popover scroll-mt-24 scroll-mb-24 flex-col gap-3 rounded-xl bg-card p-4 shadow-pop ring-1 ring-border"
        >
          <div className="flex items-center gap-2">
            {arrow(-1, t('previous'))}
            <select
              value={month}
              onChange={(event) =>
                setFocus(addMonths(focus, Number(event.target.value) - month))
              }
              aria-label={t('month')}
              className={cn(selectClass, 'flex-1')}
            >
              {Array.from({ length: 12 }, (_, at) => (
                <option key={at} value={at + 1}>
                  {intl({ month: 'short' }).format(Date.UTC(2024, at, 1))}
                </option>
              ))}
            </select>
            <select
              value={year}
              onChange={(event) =>
                setFocus(
                  addMonths(focus, (Number(event.target.value) - year) * 12),
                )
              }
              aria-label={t('year')}
              className={selectClass}
            >
              {years.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
            {arrow(1, t('next'))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: 7 }, (_, at) => (
              <span
                key={at}
                aria-hidden
                className="text-tiny font-bold text-muted"
              >
                {/* 1 January 2024 was a Monday. */}
                {intl({ weekday: 'short' }).format(Date.UTC(2024, 0, at + 1))}
              </span>
            ))}
            {Array.from({ length: blanks }, (_, at) => (
              <span key={`blank-${at}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, at) => {
              const day = addDays(first, at);
              const isPicked = day === value;
              return (
                <button
                  key={day}
                  type="button"
                  data-day={day}
                  tabIndex={day === focus ? 0 : -1}
                  disabled={!allowed(day)}
                  onClick={() => choose(day)}
                  aria-pressed={isPicked}
                  aria-label={intl({ dateStyle: 'full' }).format(toDate(day))}
                  className={cn(
                    'grid aspect-square place-items-center rounded-full text-body font-bold disabled:font-normal disabled:text-muted disabled:opacity-40',
                    isPicked
                      ? 'bg-brand text-white'
                      : 'enabled:hover:bg-meadow',
                    day === today && !isPicked && 'ring-2 ring-brand',
                  )}
                >
                  {at + 1}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between gap-2 border-t border-border pt-3 text-small font-bold">
            {allowed(today) ? (
              <button
                type="button"
                onClick={() => choose(today)}
                className="rounded-full bg-meadow px-4 py-2 text-brand"
              >
                {t('today')}
              </button>
            ) : (
              <span />
            )}
            {optional && value && (
              <button
                type="button"
                onClick={() => choose('')}
                className="rounded-full px-4 py-2 text-muted"
              >
                {t('clear')}
              </button>
            )}
            <button
              type="button"
              onClick={close}
              className="rounded-full px-4 py-2 text-muted"
            >
              {t('close')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
