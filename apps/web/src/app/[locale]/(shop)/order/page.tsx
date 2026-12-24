import type { Metadata } from 'next';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { OrderForm } from '@/components/order/order-form';
import { DeliveryInfo } from '@/components/shop/delivery-info';
import { FreeGifts } from '@/components/shop/free-gifts';
import { ChatIcon } from '@/components/ui/icons';
import { shopData } from '@/lib/shop';
import { site } from '@/config/site';
import { whatsappDisplay, whatsappLink } from '@/lib/whatsapp';
import { submitOrder } from './actions';
import { siteSettings } from '@/lib/settings';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('OrderPage');
  return { title: t('title'), description: t('intro') };
}

export default async function OrderPage() {
  const t = await getTranslations('OrderPage');
  const contact = await siteSettings();
  const tHome = await getTranslations('Home');
  const tHeader = await getTranslations('Header');
  const format = await getFormatter();
  const {
    forSale: rabbits,
    pairs,
    upcoming,
  } = await shopData(await getLocale());
  const money = (value: number) => format.number(value, 'money');
  const sexLabel = (sex: 'male' | 'female') =>
    sex === 'male' ? tHome('rabbit.male') : tHome('rabbit.female');

  const options = {
    rabbits: rabbits.map((rabbit) => ({
      value: `rabbit:${rabbit.slug}`,
      label: `${rabbit.name} (${sexLabel(rabbit.sex)}, ${rabbit.breed}), ${money(rabbit.price)}`,
    })),
    pairs: pairs.map((pair) => ({
      value: `pair:${pair.id}`,
      label: `${pair.male.name} ${tHome('ready.and')} ${pair.female.name}, ${money(pair.price)}`,
    })),
    litters: upcoming.map((litter) => ({
      value: `litter:${litter.id}`,
      label: `${litter.breed}, ${tHome('upcoming.readyOn', {
        date: format.dateTime(new Date(litter.readyDate), 'long'),
      })}`,
    })),
    boys: rabbits
      .filter((rabbit) => rabbit.sex === 'male')
      .map((rabbit) => ({
        value: rabbit.slug,
        label: `${rabbit.name}, ${money(rabbit.price)}`,
      })),
    girls: rabbits
      .filter((rabbit) => rabbit.sex === 'female')
      .map((rabbit) => ({
        value: rabbit.slug,
        label: `${rabbit.name}, ${money(rabbit.price)}`,
      })),
  };

  return (
    <>
      <PageHero title={t('title')} intro={t('intro')} />
      <section className="mx-auto grid max-w-(--container-page) grid-cols-1 items-start gap-8 px-6 pt-4 pb-20 lg:grid-cols-3">
        <div className="reveal lg:col-span-2">
          <OrderForm options={options} action={submitOrder} />
        </div>
        <div className="reveal flex flex-col gap-6">
          <aside className="flex flex-col gap-4 rounded-xl bg-meadow p-6">
            <h2 className="font-display text-h3">{tHome('cta.title')}</h2>
            <p className="text-body text-muted">{tHome('cta.text')}</p>
            <a
              href={whatsappLink(
                contact.whatsapp,
                tHome('whatsappMessage', { brand: site.name }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-body font-bold text-white"
            >
              <ChatIcon className="size-5" />
              {tHeader('whatsapp')}
              <bdi dir="ltr">{whatsappDisplay(contact.whatsapp)}</bdi>
            </a>
          </aside>
          <FreeGifts />
          <DeliveryInfo />
        </div>
      </section>
    </>
  );
}
