import { useTranslations } from 'next-intl';
import { ArrowIcon, PlayIcon } from '@/components/ui/icons';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { LocalGuide } from '@/lib/demo/guides';

// One guide in a list; the whole card opens the guide.
export function GuideCard({
  guide,
  tint,
}: {
  guide: Pick<LocalGuide, 'slug' | 'title' | 'summary' | 'minutes' | 'video'>;
  tint: 'bg-blush' | 'bg-sky' | 'bg-hay' | 'bg-meadow';
}) {
  const t = useTranslations('Home.care');

  return (
    <Link
      href={`/guides/${guide.slug}`}
      className={cn(
        'group flex h-full flex-col gap-4 rounded-xl p-6 transition duration-(--duration-base) hover:-translate-y-1 hover:shadow-pop',
        tint,
      )}
    >
      <span className="flex min-h-7 items-center gap-2">
        {guide.video && (
          <span className="inline-flex items-center gap-1 rounded-full bg-card px-3 py-1 text-tiny font-bold">
            <PlayIcon className="size-4" />
            {t('video')}
          </span>
        )}
        <span className="text-tiny text-muted">
          {t('minutes', { minutes: guide.minutes })}
        </span>
      </span>
      <h3 className="font-display text-h3">{guide.title}</h3>
      <p className="text-small text-muted">{guide.summary}</p>
      <span className="mt-auto inline-flex items-center gap-1 text-small font-bold text-brand transition-[gap] duration-(--duration-base) group-hover:gap-2">
        {t('read')}
        <ArrowIcon className="size-4" />
      </span>
    </Link>
  );
}
