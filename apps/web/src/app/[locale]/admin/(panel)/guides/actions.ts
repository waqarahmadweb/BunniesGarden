'use server';

import { eq } from 'drizzle-orm';
import { refresh, updateTag } from 'next/cache';
import { db } from '@/db';
import { guides, type GuideSection } from '@/db/schema';
import { redirect } from '@/i18n/navigation';
import { routing, type Locale } from '@/i18n/routing';
import { guideById } from '@/lib/admin/guides';
import { newWithPhotos } from '@/lib/admin/photos';
import { assertAdmin } from '@/lib/auth';
import { destroyPhoto } from '@/lib/cloudinary';
import { youtubeId } from '@/lib/guides';
import { shopTag } from '@/lib/shop';
import { slugify, uniqueSlug } from '@/lib/slug';

type GuideField = 'title' | 'minutes' | 'video' | 'sections';
export type GuideFormState = {
  errors: Partial<Record<GuideField, GuideField>>;
  saved: number;
};

const localeOf = (data: FormData): Locale => {
  const value = String(data.get('locale'));
  return routing.locales.includes(value as Locale)
    ? (value as Locale)
    : routing.defaultLocale;
};

// The parts as the form sent them (JSON), trimmed and cut to size. Never
// trusted as they come.
function readSections(raw: string): GuideSection[] | null {
  let list: unknown;
  try {
    list = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(list)) return null;
  const cut = (value: unknown, max: number) =>
    String(typeof value === 'string' ? value : '')
      .trim()
      .slice(0, max);
  return list.slice(0, 20).map((item: Record<string, unknown>) => ({
    headingEn: cut(item?.headingEn, 120),
    headingUr: cut(item?.headingUr, 120),
    textEn: cut(item?.textEn, 3000),
    textUr: cut(item?.textUr, 3000),
  }));
}

// Adds a guide (no id) or saves changes to one (with id). A guide keeps its
// first address, so shared links never break when the title changes.
export async function saveGuide(
  previous: GuideFormState,
  data: FormData,
): Promise<GuideFormState> {
  await assertAdmin();
  const text = (key: string, max = 200) =>
    String(data.get(key) ?? '')
      .trim()
      .slice(0, max);
  const id = text('id');
  if (id && !(await guideById(id))) return previous;

  const minutes = Number(text('minutes'));
  const position = Math.round(Number(text('position')) || 0);
  const videoText = text('video');
  const videoId = videoText ? youtubeId(videoText) : null;
  const sections = readSections(String(data.get('sections') ?? '[]'));

  const errors: GuideFormState['errors'] = {};
  if (!text('titleEn')) errors.title = 'title';
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60)
    errors.minutes = 'minutes';
  if (videoText && !videoId) errors.video = 'video';
  // Every part needs its English heading and text; Urdu falls back to them.
  if (
    !sections ||
    sections.length === 0 ||
    sections.some((section) => !section.headingEn || !section.textEn)
  )
    errors.sections = 'sections';
  if (Object.keys(errors).length > 0 || !sections) {
    return { ...previous, errors };
  }

  const input = {
    titleEn: text('titleEn', 120),
    titleUr: text('titleUr', 120),
    summaryEn: text('summaryEn', 300),
    summaryUr: text('summaryUr', 300),
    minutes,
    videoId,
    sections,
    position,
    published: data.get('published') === 'on',
  };

  if (id) {
    await db().update(guides).set(input).where(eq(guides.id, id));
    updateTag(shopTag);
    refresh();
    return { errors: {}, saved: previous.saved + 1 };
  }

  const taken = new Set(
    (await db().select({ slug: guides.slug }).from(guides)).map(
      (row) => row.slug,
    ),
  );
  const [created] = await db()
    .insert(guides)
    .values({
      ...input,
      ...newWithPhotos('guide', data),
      slug: uniqueSlug(slugify(input.titleEn), taken),
    })
    .returning({ id: guides.id });
  updateTag(shopTag);
  return redirect({
    href: `/admin/guides/${created.id}`,
    locale: localeOf(data),
  });
}

export async function deleteGuide(data: FormData) {
  await assertAdmin();
  const guide = await guideById(String(data.get('id') ?? ''));
  if (guide) {
    await db().delete(guides).where(eq(guides.id, guide.id));
    await Promise.all(guide.photos.map(destroyPhoto));
    updateTag(shopTag);
  }
  return redirect({ href: '/admin/guides', locale: localeOf(data) });
}
