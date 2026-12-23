import { getLocale, getTranslations } from 'next-intl/server';
import { TruckIcon } from '@/components/ui/icons';
import { siteSettings } from '@/lib/settings';

// Where, how and for how much rabbits are sent, in the owner's words from
// Settings. Nothing until it is written.
export async function DeliveryInfo() {
  const { delivery } = await siteSettings();
  const text = delivery[await getLocale()];
  if (!text) return null;
  const t = await getTranslations('Delivery');

  return (
    <section className="flex gap-4 rounded-xl bg-card p-5 shadow-card">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-meadow text-brand">
        <TruckIcon className="size-6" />
      </span>
      <div className="min-w-0">
        <h2 className="font-display text-h3">{t('title')}</h2>
        <p className="text-body whitespace-pre-line text-muted wrap-anywhere">
          {text}
        </p>
      </div>
    </section>
  );
}
