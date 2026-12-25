import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { DeliveryInfo } from '@/components/shop/delivery-info';
import { ChatIcon, PhoneIcon, PinIcon, PlusIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { whatsappDisplay, whatsappLink } from '@/lib/whatsapp';
import { siteSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('ContactPage');
  return { title: t('title'), description: t('intro') };
}

const faq = ['order', 'visit', 'age', 'pair', 'pay', 'help'] as const;

export default async function ContactPage() {
  const t = await getTranslations('ContactPage');
  const tHome = await getTranslations('Home');
  const contact = await siteSettings();
  const city = contact.city[await getLocale()];
  const number = whatsappDisplay(contact.whatsapp);

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />

      <section className="mx-auto grid max-w-(--container-page) grid-cols-1 items-start gap-8 px-6 pt-4 pb-20 lg:grid-cols-5">
        {/* Ways to reach the owner */}
        <div className="reveal flex flex-col gap-4 lg:sticky lg:top-24 lg:col-span-2">
          <div className="flex flex-col gap-4 rounded-xl bg-whatsapp p-6 text-white shadow-pop">
            <ChatIcon className="size-10" />
            <h2 className="font-display text-h2">{t('whatsappTitle')}</h2>
            <p className="text-body">{t('whatsappText')}</p>
            <a
              href={whatsappLink(
                contact.whatsapp,
                tHome('whatsappMessage', { brand: site.name }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-card px-6 py-4 text-body font-bold text-whatsapp transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
            >
              <ChatIcon className="size-5" />
              <span dir="ltr">{number}</span>
            </a>
          </div>
          <a
            href={`tel:+${contact.whatsapp}`}
            className="flex items-center gap-3 rounded-xl bg-card p-5 text-body font-bold shadow-card transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
          >
            <span className="grid size-11 place-items-center rounded-full bg-meadow text-brand">
              <PhoneIcon className="size-5" />
            </span>
            <span>
              {t('call')} <bdi dir="ltr">{number}</bdi>
            </span>
          </a>
          {city && (
            <p className="flex items-center gap-3 rounded-xl bg-card p-5 text-body font-bold shadow-card">
              <span className="grid size-11 place-items-center rounded-full bg-meadow text-brand">
                <PinIcon className="size-5" />
              </span>
              {t('city', { city })}
            </p>
          )}
          <DeliveryInfo />
        </div>

        {/* Questions people ask */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <h2 className="reveal font-display text-h1">{t('faqTitle')}</h2>
          <ul className="flex flex-col gap-3">
            {faq.map((key) => (
              <li key={key} className="reveal">
                <details className="group rounded-xl bg-card shadow-card open:shadow-pop">
                  <summary className="flex items-center justify-between gap-4 p-5 font-display text-h3 [&::-webkit-details-marker]:hidden">
                    {t(`faq.${key}.q`)}
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-meadow text-brand transition-transform duration-(--duration-base) group-open:rotate-45">
                      <PlusIcon className="size-5" />
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-body text-muted motion-safe:group-open:animate-pop">
                    {t(`faq.${key}.a`)}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
