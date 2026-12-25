import { useFormatter, useTranslations } from 'next-intl';
import type { cloudinaryUsage } from '@/lib/cloudinary';
import { cn } from '@/lib/cn';

// From this share of the credits on, the owner is warned.
const lowAt = 0.8;

// How much of the photo service's plan is used.
export function StorageCredits({
  usage,
}: {
  usage: Awaited<ReturnType<typeof cloudinaryUsage>>;
}) {
  const t = useTranslations('Admin.visits');
  const format = useFormatter();
  const amount = (value: number) =>
    format.number(value, { maximumFractionDigits: 1 });
  const size = (bytes: number) => {
    const inGb = bytes >= 1e9;
    return format.number(bytes / (inGb ? 1e9 : 1e6), {
      style: 'unit',
      unit: inGb ? 'gigabyte' : 'megabyte',
      maximumFractionDigits: inGb ? 1 : 0,
    });
  };
  const share =
    usage?.credits != null && usage.limit ? usage.credits / usage.limit : null;
  const low = share !== null && share >= lowAt;

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-card">
      <div>
        <h2 className="font-display text-h3">{t('storage')}</h2>
        <p className="text-small text-muted">{t('storageText')}</p>
      </div>
      {usage === null ? (
        <p className="text-body text-muted">{t('storageFailed')}</p>
      ) : (
        <>
          {usage.credits !== null && (
            <div className="flex flex-col gap-2">
              <p className="font-display text-h2">
                {usage.limit
                  ? t('credits', {
                      used: amount(usage.credits),
                      limit: amount(usage.limit),
                    })
                  : t('creditsOnly', { used: amount(usage.credits) })}
              </p>
              {share !== null && (
                <span aria-hidden className="block rounded-full bg-chip">
                  <span
                    style={{ width: `${Math.min(100, share * 100)}%` }}
                    className={cn(
                      'block h-3 rounded-full',
                      low ? 'bg-error' : 'bg-brand',
                    )}
                  />
                </span>
              )}
              {low && (
                <p className="text-small font-bold text-error">
                  {t('creditsLow')}
                </p>
              )}
            </div>
          )}
          <dl className="grid grid-cols-2 gap-3">
            {(
              [
                [t('stored'), usage.storageBytes],
                [t('sent'), usage.bandwidthBytes],
              ] as const
            ).map(([label, bytes]) => (
              <div key={label} className="rounded-lg bg-canvas p-3">
                <dt className="text-small text-muted">{label}</dt>
                <dd className="text-body font-bold">
                  <bdi>{size(bytes)}</bdi>
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </section>
  );
}
