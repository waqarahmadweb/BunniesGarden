import type { Metadata } from 'next';
import { getFormatter, getLocale, getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/page-hero';
import { OrderForm, type OrderOptions } from '@/components/order/order-form';
import { sexSymbol } from '@/components/rabbits/sex';
import { DeliveryInfo } from '@/components/shop/delivery-info';
import { FreeGifts } from '@/components/shop/free-gifts';
import { ChatIcon } from '@/components/ui/icons';
import type { Sex } from '@/lib/rabbits';
import { shopData, type ShopRabbit } from '@/lib/shop';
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

  const pictureOf = (rabbit: ShopRabbit) => ({
    photo: rabbit.photos[0],
    coat: rabbit.coat,
    lop: rabbit.lop,
    sex: rabbit.sex,
  });
  // A single rabbit as a choice. `value` is what the form sends.
  const choiceOf = (rabbit: ShopRabbit, value: string) => ({
    value,
    name: `${sexSymbol[rabbit.sex]} ${rabbit.name}`,
    detail: rabbit.breedName,
    price: money(rabbit.price),
    pictures: [pictureOf(rabbit)],
  });
  const ofSex = (sex: Sex) =>
    rabbits
      .filter((rabbit) => rabbit.sex === sex)
      .map((rabbit) => choiceOf(rabbit, rabbit.slug));

  const options: OrderOptions = {
    rabbits: rabbits
      .filter((rabbit) => !rabbit.pairOnly)
      .map((rabbit) => choiceOf(rabbit, `rabbit:${rabbit.slug}`)),
    pairs: pairs.map((pair) => ({
      value: `pair:${pair.id}`,
      name: `${pair.male.name} ${tHome('ready.and')} ${pair.female.name}`,
      detail: [...new Set([pair.male.breedName, pair.female.breedName])].join(
        ' · ',
      ),
      price: money(pair.price),
      // Its own photo of the two together, else one of each.
      pictures: pair.photos[0]
        ? [{ ...pictureOf(pair.male), photo: pair.photos[0] }]
        : [pictureOf(pair.male), pictureOf(pair.female)],
    })),
    litters: upcoming.map((litter) => ({
      value: `litter:${litter.id}`,
      name: litter.breedName,
      detail: tHome('upcoming.readyOn', {
        date: format.dateTime(new Date(litter.readyDate), 'long'),
      }),
      pictures: [
        { photo: litter.photos[0], coat: litter.coat, lop: litter.lop },
      ],
    })),
    boys: ofSex('male'),
    girls: ofSex('female'),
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
