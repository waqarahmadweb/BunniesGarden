'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useSaveForm } from '@/components/admin/use-save-form';
import { Logo } from '@/components/layout/logo';
import { RabbitArt } from '@/components/rabbits/rabbit-art';
import { ColorPicker } from '@/components/ui/color-picker';
import { SubmitButton } from '@/components/ui/submit-button';
import { coats } from '@/config/coats';
import { site } from '@/config/site';
import type { SiteTheme } from '@/db/schema';
import { cn } from '@/lib/cn';
import {
  lookNames,
  looks,
  originalTheme,
  primaries,
  safeTheme,
  secondaries,
  themeTokens,
} from '@/lib/theme';
import { saveTheme } from './actions';

// The site colours in three easy steps, with a small copy of the shop that
// changes along. Nothing changes for visitors until Save.
export function ThemeForm({ current }: { current: SiteTheme | null }) {
  const t = useTranslations('Admin.theme');
  const [state, form, pending] = useSaveForm(saveTheme, { saved: 0 });
  const [theme, setTheme] = useState(current ?? originalTheme);
  // Whether anything was picked since the last save.
  const [savedAt, setSavedAt] = useState(0);
  const change = (next: Partial<SiteTheme>) => {
    setTheme((now) => ({ ...now, ...next }));
    setSavedAt(state.saved);
  };

  const safe = safeTheme(theme);
  const darker =
    safe.primary !== theme.primary.toLowerCase() ||
    safe.secondary !== theme.secondary.toLowerCase();

  return (
    <form
      {...form}
      className="grid items-start gap-8 rounded-xl bg-card p-5 shadow-card sm:p-8 lg:grid-cols-2"
    >
      <div className="flex flex-col gap-6">
        <div>
          <h2 className="font-display text-h2">{t('title')}</h2>
          <p className="text-small text-muted">{t('intro')}</p>
        </div>

        <fieldset className="flex min-w-0 flex-col gap-3">
          <legend className="mb-1 text-body font-bold">{t('look')}</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {lookNames.map((look) => (
              <label
                key={look}
                style={{ backgroundColor: looks[look].meadow }}
                className="flex cursor-pointer flex-col gap-2 rounded-lg p-3 has-checked:ring-3 has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
              >
                <input
                  type="radio"
                  name="look"
                  value={look}
                  checked={safe.look === look}
                  onChange={() => change({ look })}
                  className="sr-only"
                />
                <span aria-hidden className="flex gap-1">
                  {[looks[look].canvas, looks[look].hay, looks[look].chip].map(
                    (color) => (
                      <span
                        key={color}
                        style={{ backgroundColor: color }}
                        className="size-6 rounded-full ring-1 ring-ink/10"
                      />
                    ),
                  )}
                </span>
                <span className="text-small font-bold">
                  {t(`looks.${look}`)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-3">
          <p className="text-body font-bold">{t('primary')}</p>
          <ColorPicker
            name="primary"
            label={t('primary')}
            colors={primaries}
            value={theme.primary}
            onChange={(primary) => change({ primary })}
          />
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-body font-bold">{t('secondary')}</p>
          <ColorPicker
            name="secondary"
            label={t('secondary')}
            colors={secondaries}
            value={theme.secondary}
            onChange={(secondary) => change({ secondary })}
          />
        </div>
        {darker && (
          <p className="rounded-lg bg-warning-soft p-3 text-small text-warning">
            {t('darker')}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <SubmitButton
            pending={pending}
            label={t('save')}
            busyLabel={t('saving')}
          />
          <button
            type="button"
            onClick={() => change(originalTheme)}
            className="rounded-full px-4 py-3 text-small font-bold text-muted underline underline-offset-4"
          >
            {t('original')}
          </button>
          {state.saved > savedAt && (
            <output className="text-body font-bold text-success motion-safe:animate-pop">
              {t('saved')}
            </output>
          )}
        </div>
      </div>

      <ThemePreview theme={theme} />
    </form>
  );
}

// A small shop page in the picked colours. The tokens are set on this box
// only, so everything inside uses them. Only a picture: nothing to tap.
function ThemePreview({ theme }: { theme: SiteTheme }) {
  const t = useTranslations('Admin.theme');
  const tHome = useTranslations('Home');
  const tHeader = useTranslations('Header');

  return (
    <div className="flex flex-col gap-2 lg:sticky lg:top-24">
      <p className="text-small font-bold text-muted">{t('preview')}</p>
      <div
        aria-hidden
        style={themeTokens(theme)}
        className="overflow-hidden rounded-xl bg-canvas text-ink ring-1 ring-border select-none"
      >
        <div className="flex items-center justify-between gap-2 bg-card px-4 py-3">
          <span className="flex items-center gap-2 font-display text-h3 text-brand">
            <Logo className="size-8" />
            {site.name}
          </span>
          <span className="rounded-full bg-meadow px-3 py-1 text-tiny font-bold text-brand">
            {tHeader('rabbits')}
          </span>
        </div>
        <div className="flex flex-col items-start gap-3 bg-linear-to-br from-hay to-meadow to-40% px-4 py-6">
          <p className="font-display text-h2 text-brand">{t('sampleTitle')}</p>
          <p className="text-small text-muted">{t('sampleText')}</p>
          <span className="flex flex-wrap gap-2 text-small font-bold">
            <span className="rounded-full bg-brand px-4 py-2 text-white">
              {t('sampleButton')}
            </span>
            <span className="rounded-full bg-card px-4 py-2 text-brand">
              {t('sampleSecond')}
            </span>
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 p-4">
          {(['male', 'female'] as const).map((sex, index) => (
            <div
              key={sex}
              className="overflow-hidden rounded-lg bg-card shadow-card"
            >
              <div
                className={cn(
                  'relative grid place-items-center p-3',
                  sex === 'male' ? 'bg-sky' : 'bg-blush',
                )}
              >
                <RabbitArt coat={coats[index + 2]} lop className="size-16" />
                {index === 0 && (
                  <span className="absolute start-2 top-2 rounded-full bg-accent px-2 py-0.5 text-tiny font-bold text-white">
                    {t('sampleBadge')}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1 p-3">
                <span className="text-small font-bold">
                  {tHome(`rabbit.${sex}`)}
                </span>
                <span className="font-display text-brand">PKR 9,500</span>
                <span className="self-start rounded-full bg-chip px-2 text-tiny">
                  Holland Lop
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="bg-brand px-4 py-3 text-small font-bold text-white">
          {site.name}
        </div>
      </div>
    </div>
  );
}
