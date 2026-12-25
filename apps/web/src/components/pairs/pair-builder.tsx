'use client';

import { useSiteSettings } from '@/components/site-settings';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { RegularPrice } from '@/components/rabbits/regular-price';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { ShareButton } from '@/components/shop/share-button';
import { ChatIcon, CheckIcon, PlusIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { ShopPair, ShopRabbit } from '@/lib/shop';
import type { Sex } from '@/lib/rabbits';
import { customPairPrice, customPairSlug } from '@/lib/rabbits';
import { whatsappLink } from '@/lib/whatsapp';

type Rabbit = ShopRabbit;
type ReadyPair = Pick<ShopPair, 'maleId' | 'femaleId' | 'price'>;

// Make your own pair in three plain steps: tap a boy, tap a girl, send it on
// WhatsApp. Big cards and one clear total, so it works on any phone.
export function PairBuilder({
  rabbits,
  readyPairs,
}: {
  rabbits: Rabbit[];
  readyPairs: ReadyPair[];
}) {
  const t = useTranslations('Home');
  const locale = useLocale();
  const contact = useSiteSettings();
  const format = useFormatter();
  const money = (value: number) => format.number(value, 'money');
  const [boyId, setBoyId] = useState<string | null>(null);
  const [girlId, setGirlId] = useState<string | null>(null);

  // A rabbit page links here as ?pick=<slug>: start with that rabbit picked.
  // Read once in the browser, so the page itself stays fully static.
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get('pick');
    const picked = rabbits.find((rabbit) => rabbit.slug === slug);
    if (picked?.sex === 'male') setBoyId(picked.id);
    if (picked?.sex === 'female') setGirlId(picked.id);
  }, [rabbits]);

  const boys = rabbits.filter((rabbit) => rabbit.sex === 'male');
  const girls = rabbits.filter((rabbit) => rabbit.sex === 'female');
  const boy = boys.find((rabbit) => rabbit.id === boyId);
  const girl = girls.find((rabbit) => rabbit.id === girlId);
  const total = boy && girl ? customPairPrice(boy, girl) : null;
  // Until both are picked, the total counts what is picked so far.
  const runningTotal = (boy?.price ?? 0) + (girl?.price ?? 0);
  // Before any sale price, to cross out beside the total.
  const normalTotal =
    (boy?.regularPrice ?? boy?.price ?? 0) +
    (girl?.regularPrice ?? girl?.price ?? 0);
  // The same two as a ready-made pair can cost less: say so.
  const ready =
    boy && girl
      ? readyPairs.find(
          (pair) => pair.maleId === boy.id && pair.femaleId === girl.id,
        )
      : undefined;
  const send =
    boy && girl && total !== null
      ? whatsappLink(
          contact.whatsapp,
          t('build.message', {
            brand: site.name,
            boy: boy.name,
            girl: girl.name,
            total: money(total),
          }),
          { path: `/pairs/${customPairSlug(boy, girl)}`, locale },
        )
      : null;

  const reset = () => {
    setBoyId(null);
    setGirlId(null);
  };

  return (
    <section id="build" className="scroll-mt-16 bg-meadow">
      <div className="mx-auto max-w-(--container-page) px-6 py-16">
        <div className="mb-10 flex max-w-2xl flex-col gap-2">
          <h2 className="font-display text-h1">{t('build.title')}</h2>
          <p className="text-body text-muted">{t('build.text')}</p>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-10 lg:col-span-2">
            <Choices
              step={1}
              legend={t('build.stepBoy')}
              name="boy"
              sex="male"
              rabbits={boys}
              selected={boyId}
              onSelect={setBoyId}
            />
            <Choices
              step={2}
              legend={t('build.stepGirl')}
              name="girl"
              sex="female"
              rabbits={girls}
              selected={girlId}
              onSelect={setGirlId}
            />
          </div>

          {/* Your pair: stays in view beside the choices on wide screens */}
          <aside className="flex min-w-0 flex-col gap-5 rounded-xl bg-card p-6 shadow-pop lg:sticky lg:top-20">
            <h3 className="flex items-center gap-3 font-display text-h3">
              <StepNumber step={3} />
              {t('build.stepSend')}
            </h3>

            <div className="flex flex-col gap-2">
              <Slot
                rabbit={boy}
                sex="male"
                empty={t('build.noBoy')}
                money={money}
              />
              <PlusIcon className="mx-auto size-5 text-muted" />
              <Slot
                rabbit={girl}
                sex="female"
                empty={t('build.noGirl')}
                money={money}
              />
            </div>

            <div
              aria-live="polite"
              className="flex flex-col gap-3 border-t border-border pt-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <p className="text-body font-bold">{t('build.total')}</p>
                <p
                  key={runningTotal}
                  className={cn(
                    'font-display text-h2 whitespace-nowrap motion-safe:animate-pop',
                    total !== null ? 'text-brand' : 'text-muted',
                  )}
                >
                  {normalTotal > runningTotal && (
                    <s className="me-2 font-sans text-small font-normal text-muted">
                      {money(normalTotal)}
                    </s>
                  )}
                  {money(runningTotal)}
                </p>
              </div>
              {ready && total !== null && ready.price < total && (
                <a
                  href="#ready"
                  className="rounded-lg bg-accent-soft p-3 text-small font-bold underline-offset-4 hover:underline"
                >
                  {t('build.matchesReady', {
                    price: money(ready.price),
                    amount: money(total - ready.price),
                  })}
                </a>
              )}
            </div>

            {send ? (
              <a
                href={send}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-4 text-center text-body font-bold text-white"
              >
                <ChatIcon className="size-5 shrink-0" />
                {t('build.send')}
              </a>
            ) : null}
            {send && boy && girl ? (
              <>
                <Link
                  href={`/order?boy=${boy.slug}&girl=${girl.slug}`}
                  className="flex items-center justify-center rounded-full border-2 border-brand px-6 py-3 text-body font-bold text-brand"
                >
                  {t('build.order')}
                </Link>
                {/* A page of its own for these two, to send to someone. */}
                <Link
                  href={`/pairs/${customPairSlug(boy, girl)}`}
                  className="flex items-center justify-center rounded-full px-6 py-2 text-body font-bold text-brand underline underline-offset-4"
                >
                  {t('build.see')}
                </Link>
                <ShareButton
                  title={`${boy.name} ${t('ready.and')} ${girl.name}`}
                  path={`/pairs/${customPairSlug(boy, girl)}`}
                  className="justify-center"
                />
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled
                  aria-describedby="pair-hint"
                  className="flex items-center justify-center gap-2 rounded-full bg-chip px-6 py-4 text-body font-bold text-muted"
                >
                  <ChatIcon className="size-5" />
                  {t('build.send')}
                </button>
                <p id="pair-hint" className="text-center text-small text-muted">
                  {t('build.sendHint')}
                </p>
              </div>
            )}

            {(boy || girl) && (
              <button
                type="button"
                onClick={reset}
                className="self-center text-small font-bold text-muted underline underline-offset-4"
              >
                {t('build.reset')}
              </button>
            )}
          </aside>
        </div>
      </div>

      {/* Phones: the total and the send button stay above the menu once a
          rabbit is picked, so nobody has to scroll to find them. */}
      {(boy || girl) && (
        <div
          data-phone-bar
          className="bottom-tabs fixed inset-x-0 z-(--z-header) border-t border-border bg-card px-4 py-3 shadow-pop lg:hidden"
        >
          <div className="mx-auto flex max-w-(--container-page) items-center justify-between gap-3">
            <div>
              <p className="text-tiny text-muted">{t('build.total')}</p>
              <p
                key={runningTotal}
                className={cn(
                  'font-display text-h3 motion-safe:animate-pop',
                  total !== null ? 'text-brand' : 'text-muted',
                )}
              >
                {money(runningTotal)}
              </p>
              {total === null && (
                <p className="text-tiny text-muted">{t('build.sendHint')}</p>
              )}
            </div>
            {send && (
              <a
                href={send}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('build.send')}
                className="flex shrink-0 items-center gap-2 rounded-full bg-whatsapp px-5 py-3 text-small font-bold text-white"
              >
                <ChatIcon className="size-5" />
                {t('build.sendShort')}
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

function StepNumber({ step }: { step: number }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-sans text-body font-bold text-white">
      {step}
    </span>
  );
}

// One step's rabbits as big tap cards. Real radio buttons underneath, so
// keyboards and screen readers get a normal "pick one" list.
function Choices({
  step,
  legend,
  name,
  sex,
  rabbits,
  selected,
  onSelect,
}: {
  step: number;
  legend: string;
  name: string;
  sex: Sex;
  rabbits: Rabbit[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  const t = useTranslations('Home');
  const format = useFormatter();

  return (
    // min-w-0: a fieldset grows to fit its content by default, which would
    // let the swipe row widen the whole page on phones.
    <fieldset className="min-w-0">
      <legend className="mb-4 flex items-center gap-3 font-display text-h2">
        <StepNumber step={step} />
        {legend} {sexSymbol[sex]}
      </legend>
      {/* Phones: one row to swipe through, so no card sits alone. */}
      <div className="-mx-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-6 py-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0">
        {rabbits.map((rabbit) => (
          <label
            key={rabbit.id}
            className="group relative flex w-36 shrink-0 cursor-pointer snap-start flex-col gap-1 rounded-xl bg-card p-3 sm:w-auto shadow-card ring-brand transition-transform duration-(--duration-fast) hover:-translate-y-0.5 has-checked:ring-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
          >
            <input
              type="radio"
              name={name}
              value={rabbit.id}
              checked={selected === rabbit.id}
              onChange={() => onSelect(rabbit.id)}
              className="sr-only"
            />
            <span
              className={cn(
                'relative mb-2 block h-32 overflow-hidden rounded-lg px-4 pt-4 pb-2 sm:h-36',
                sexTint[rabbit.sex],
              )}
            >
              <RabbitPicture
                photos={rabbit.photos}
                coat={rabbit.coat}
                lop={rabbit.lop}
                alt={rabbit.name}
                sizes="(min-width: 640px) 12rem, 45vw"
                artClassName="mx-auto h-full max-w-full motion-safe:group-hover:animate-hop"
              />
            </span>
            <span className="font-display text-h3">{rabbit.name}</span>
            <span className="text-small text-muted">{rabbit.breedName}</span>
            <span className="text-small text-muted">
              {t('rabbit.age', rabbit.age)}
            </span>
            <span className="font-display text-h3 text-brand">
              {format.number(rabbit.price, 'money')}
            </span>
            <RegularPrice rabbit={rabbit} />
            <span className="absolute end-2 top-2 hidden size-9 place-items-center rounded-full bg-brand text-white shadow-card group-has-checked:grid motion-safe:group-has-checked:animate-pop">
              <CheckIcon className="size-5" />
              <span className="sr-only">{t('build.picked')}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// A filled or empty place in "your pair".
function Slot({
  rabbit,
  sex,
  empty,
  money,
}: {
  rabbit: Rabbit | undefined;
  sex: Sex;
  empty: string;
  money: (value: number) => string;
}) {
  if (!rabbit) {
    return (
      <div className="flex items-center gap-3 rounded-lg border-2 border-dashed border-field p-3 text-small text-muted">
        <span
          className={cn(
            'grid size-14 place-items-center rounded-full text-h3',
            sexTint[sex],
          )}
        >
          {sexSymbol[sex]}
        </span>
        {empty}
      </div>
    );
  }

  return (
    <div
      key={rabbit.id}
      className={cn(
        'flex items-center gap-3 rounded-lg p-3 motion-safe:animate-pop',
        sexTint[sex],
      )}
    >
      <span className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-card">
        <RabbitPicture
          photos={rabbit.photos}
          coat={rabbit.coat}
          lop={rabbit.lop}
          alt=""
          sizes="3.5rem"
          artClassName="size-11"
        />
      </span>
      {/* The price under the name: side by side they don't fit a narrow column. */}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-h3 wrap-anywhere">
          {sexSymbol[sex]}&nbsp;{rabbit.name}
        </span>
        <span className="block font-display text-body font-bold">
          {money(rabbit.price)}
        </span>
      </span>
    </div>
  );
}
