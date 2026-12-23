'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { CheckIcon, PlusIcon } from './icons';

const round =
  'grid size-11 cursor-pointer place-items-center rounded-full shadow-card transition duration-(--duration-fast) hover:scale-110';
const picked = 'ring-3 ring-ink ring-offset-2 ring-offset-card';

// Round colours to tap, and one more to mix any other colour. The form gets
// the picked one as `name`.
export function ColorPicker({
  name,
  label,
  colors,
  value,
  onChange,
}: {
  name: string;
  label: string;
  colors: readonly string[];
  value: string;
  onChange: (color: string) => void;
}) {
  const t = useTranslations('Admin.color');
  const current = value.toLowerCase();
  const isOwn = !colors.includes(current);

  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-3">
      <input type="hidden" name={name} value={current} />
      {colors.map((color, index) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          aria-label={t('option', { number: index + 1 })}
          aria-pressed={color === current}
          style={{ backgroundColor: color }}
          className={cn(round, color === current && picked)}
        >
          {color === current && <Tick />}
        </button>
      ))}
      <label
        style={isOwn ? { backgroundColor: current } : undefined}
        className={cn(
          round,
          'relative has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand',
          isOwn ? picked : 'bg-rainbow',
        )}
        title={t('own')}
      >
        {isOwn ? (
          <Tick />
        ) : (
          <span className="grid size-6 place-items-center rounded-full bg-card">
            <PlusIcon className="size-4" />
          </span>
        )}
        {/* The browser's own colour mixer, opened by tapping the circle. */}
        <input
          type="color"
          value={current}
          onChange={(event) => onChange(event.target.value)}
          aria-label={t('own')}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

// On a white dot, so it shows on light and dark colours alike.
function Tick() {
  return (
    <span className="grid size-6 place-items-center rounded-full bg-card text-ink motion-safe:animate-pop">
      <CheckIcon className="size-4" />
    </span>
  );
}
