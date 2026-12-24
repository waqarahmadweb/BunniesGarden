'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { saveGuide } from '@/app/[locale]/admin/(panel)/guides/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { PlusIcon } from '@/components/ui/icons';
import { SubmitButton } from '@/components/ui/submit-button';
import type { GuideSection } from '@/db/schema';
import type { AdminGuide } from '@/lib/admin/guides';
import { BilingualField } from './bilingual-field';
import { PhotoManager } from './photo-manager';
import { useNewId, useSaveForm } from './use-save-form';

const emptySection: GuideSection = {
  headingEn: '',
  headingUr: '',
  textEn: '',
  textUr: '',
};

// Write a guide, with its photos in the same form.
export function NewGuideForm({ newId }: { newId: string }) {
  const id = useNewId(newId);
  return <GuideForm key={id} newId={id} />;
}

// Write or edit a care guide in both languages: title, summary, an optional
// YouTube video, and its parts (a heading and text each), in order.
export function GuideForm({
  guide,
  newId,
}: {
  guide?: AdminGuide;
  newId?: string;
}) {
  const t = useTranslations('Admin.guides');
  const locale = useLocale();
  const [state, form, pending] = useSaveForm(saveGuide, {
    errors: {},
    saved: 0,
  });
  const [uploading, setUploading] = useState(false);
  // Each part has a number of its own, so its fields move with it.
  const nextKey = useRef(guide?.sections.length || 1);
  const [parts, setParts] = useState(() =>
    (guide?.sections.length ? guide.sections : [emptySection]).map(
      (section, key) => ({ key, section }),
    ),
  );
  const error = (field: keyof typeof state.errors) => {
    const code = state.errors[field];
    return code ? t(`errors.${code}`) : null;
  };

  const update = (key: number, change: Partial<GuideSection>) =>
    setParts((list) =>
      list.map((part) =>
        part.key === key
          ? { key, section: { ...part.section, ...change } }
          : part,
      ),
    );
  const move = (index: number, by: -1 | 1) =>
    setParts((list) => {
      const next = [...list];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {guide && <input type="hidden" name="id" value={guide.id} />}
      <input
        type="hidden"
        name="sections"
        value={JSON.stringify(parts.map((part) => part.section))}
      />

      <BilingualField
        name="title"
        labelEn={t('form.titleEn')}
        labelUr={t('form.titleUr')}
        en={guide?.titleEn}
        ur={guide?.titleUr}
        maxLength={120}
        error={error('title')}
      />
      <BilingualField
        name="summary"
        labelEn={t('form.summaryEn')}
        labelUr={t('form.summaryUr')}
        en={guide?.summaryEn}
        ur={guide?.summaryUr}
        rows={2}
        maxLength={300}
      />

      <Field id="minutes" label={t('form.minutes')} error={error('minutes')}>
        <input
          id="minutes"
          name="minutes"
          type="number"
          inputMode="numeric"
          min={1}
          max={60}
          dir="ltr"
          defaultValue={guide?.minutes ?? 5}
          aria-describedby={describedBy('minutes', undefined, error('minutes'))}
          className={inputClass(error('minutes'))}
        />
      </Field>
      <Field
        id="position"
        label={t('form.position')}
        hint={t('form.positionHint')}
      >
        <input
          id="position"
          name="position"
          type="number"
          inputMode="numeric"
          dir="ltr"
          defaultValue={guide?.position ?? 0}
          aria-describedby="position-hint"
          className={inputClass()}
        />
      </Field>

      <Field
        id="video"
        label={t('form.video')}
        hint={t('form.videoHint')}
        error={error('video')}
        className="sm:col-span-2"
      >
        <input
          id="video"
          name="video"
          type="url"
          dir="ltr"
          placeholder="https://youtu.be/..."
          defaultValue={
            guide?.videoId ? `https://youtu.be/${guide.videoId}` : ''
          }
          aria-describedby={describedBy(
            'video',
            t('form.videoHint'),
            error('video'),
          )}
          className={inputClass(error('video'))}
        />
      </Field>
      <div className="flex flex-col gap-1 sm:col-span-2">
        <label className="flex cursor-pointer items-center gap-3 py-2 text-body font-bold">
          <input
            type="checkbox"
            name="published"
            defaultChecked={guide?.published ?? true}
            className="size-5 accent-brand"
          />
          {t('form.published')}
        </label>
      </div>

      <fieldset className="flex min-w-0 flex-col gap-4 sm:col-span-2">
        <legend className="mb-2 font-display text-h2">{t('form.parts')}</legend>
        {error('sections') && (
          <p className="text-small font-bold text-error">{error('sections')}</p>
        )}
        {parts.map(({ key, section }, index) => (
          <div
            key={key}
            className="grid gap-4 rounded-lg border-2 border-border p-4 sm:grid-cols-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 sm:col-span-2">
              <p className="font-bold">
                {t('form.part', { number: index + 1 })}
              </p>
              <div className="flex flex-wrap gap-2 text-small font-bold">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  className="rounded-full bg-chip px-3 py-1.5 disabled:opacity-40"
                >
                  {t('form.earlier')}
                </button>
                <button
                  type="button"
                  disabled={index === parts.length - 1}
                  onClick={() => move(index, 1)}
                  className="rounded-full bg-chip px-3 py-1.5 disabled:opacity-40"
                >
                  {t('form.later')}
                </button>
                <button
                  type="button"
                  disabled={parts.length === 1}
                  onClick={() =>
                    setParts((list) => list.filter((part) => part.key !== key))
                  }
                  className="rounded-full px-3 py-1.5 text-error underline underline-offset-4 disabled:opacity-40"
                >
                  {t('form.removePart')}
                </button>
              </div>
            </div>
            <BilingualField
              name={`heading${key}`}
              labelEn={t('form.headingEn')}
              labelUr={t('form.headingUr')}
              en={section.headingEn}
              ur={section.headingUr}
              maxLength={120}
              onChange={({ en, ur }) =>
                update(key, {
                  ...(en !== undefined && { headingEn: en }),
                  ...(ur !== undefined && { headingUr: ur }),
                })
              }
            />
            <BilingualField
              name={`text${key}`}
              labelEn={t('form.textEn')}
              labelUr={t('form.textUr')}
              en={section.textEn}
              ur={section.textUr}
              rows={5}
              maxLength={3000}
              onChange={({ en, ur }) =>
                update(key, {
                  ...(en !== undefined && { textEn: en }),
                  ...(ur !== undefined && { textUr: ur }),
                })
              }
            />
          </div>
        ))}
        <button
          type="button"
          disabled={parts.length >= 20}
          onClick={() => {
            const key = nextKey.current++;
            setParts((list) => [...list, { key, section: emptySection }]);
          }}
          className="inline-flex items-center gap-2 self-start rounded-full bg-meadow px-5 py-2.5 text-body font-bold text-brand disabled:opacity-40"
        >
          <PlusIcon className="size-5" />
          {t('form.addPart')}
        </button>
      </fieldset>

      {newId && (
        <>
          <input type="hidden" name="newId" value={newId} />
          <PhotoManager owner="guide" id={newId} draft onBusy={setUploading} />
        </>
      )}

      <div className="flex items-center gap-4 sm:col-span-2">
        <SubmitButton
          pending={pending || uploading}
          label={t('form.save')}
          busyLabel={t('form.saving')}
        />
        {state.saved > 0 && Object.keys(state.errors).length === 0 && (
          <output className="text-body font-bold text-success motion-safe:animate-pop">
            {t('form.saved')}
          </output>
        )}
      </div>
    </form>
  );
}
