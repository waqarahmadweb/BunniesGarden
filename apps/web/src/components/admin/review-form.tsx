'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { saveReview } from '@/app/[locale]/admin/(panel)/reviews/actions';
import { describedBy, Field, inputClass } from '@/components/ui/field';
import { StarIcon } from '@/components/ui/icons';
import { SubmitButton } from '@/components/ui/submit-button';
import type { AdminReview } from '@/lib/admin/reviews';
import { cn } from '@/lib/cn';
import { BilingualField } from './bilingual-field';
import { PhotoManager } from './photo-manager';
import { useNewId, useSaveForm } from './use-save-form';

// Add a review, with its photo in the same form.
export function NewReviewForm({ newId }: { newId: string }) {
  const id = useNewId(newId);
  return <ReviewForm key={id} newId={id} />;
}

// What a buyer said: who, how many stars, and their words.
export function ReviewForm({
  review,
  newId,
}: {
  review?: AdminReview;
  newId?: string;
}) {
  const t = useTranslations('Admin.reviews');
  const locale = useLocale();
  const [state, form, pending] = useSaveForm(saveReview, {
    errors: {},
    saved: 0,
  });
  const [stars, setStars] = useState(review?.stars ?? 5);
  const [uploading, setUploading] = useState(false);
  const nameError = state.errors.name ? t('errors.name') : null;

  return (
    <form
      {...form}
      className="grid gap-5 rounded-xl bg-card p-5 shadow-card sm:grid-cols-2 sm:p-8"
    >
      <input type="hidden" name="locale" value={locale} />
      {review && <input type="hidden" name="id" value={review.id} />}

      <Field id="name" label={t('form.name')} error={nameError}>
        <input
          id="name"
          name="name"
          defaultValue={review?.name}
          maxLength={60}
          aria-describedby={describedBy('name', undefined, nameError)}
          className={inputClass(nameError)}
        />
      </Field>
      <Field id="city" label={t('form.city')}>
        <input
          id="city"
          name="city"
          defaultValue={review?.city}
          maxLength={60}
          className={inputClass()}
        />
      </Field>

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-body font-bold">{t('form.stars')}</legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <label
              key={star}
              className="grid size-11 cursor-pointer place-items-center rounded-full text-accent has-focus-visible:outline-2 has-focus-visible:outline-brand"
            >
              <input
                type="radio"
                name="stars"
                value={star}
                checked={stars === star}
                onChange={() => setStars(star)}
                aria-label={String(star)}
                className="sr-only"
              />
              <StarIcon
                className={cn('size-8', star <= stars && 'fill-current')}
              />
            </label>
          ))}
        </div>
      </fieldset>

      <BilingualField
        name="text"
        labelEn={t('form.textEn')}
        labelUr={t('form.textUr')}
        en={review?.textEn}
        ur={review?.textUr}
        rows={4}
        maxLength={800}
        error={state.errors.text ? t('errors.text') : null}
      />
      <label className="flex cursor-pointer items-center gap-3 py-2 text-body font-bold sm:col-span-2">
        <input
          type="checkbox"
          name="published"
          defaultChecked={review?.published ?? true}
          className="size-5 accent-brand"
        />
        {t('form.published')}
      </label>

      {newId && (
        <>
          <input type="hidden" name="newId" value={newId} />
          <PhotoManager owner="review" id={newId} draft onBusy={setUploading} />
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
