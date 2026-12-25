import { getTranslations } from 'next-intl/server';
import { BreedAlertForm } from '@/components/shop/breed-alert-form';
import { ArrowIcon } from '@/components/ui/icons';
import { breeds } from '@/config/breeds';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import type { ShopRabbit, SoldRabbit } from '@/lib/shop';
import { RabbitCard } from './rabbit-card';
import { RabbitPicture } from './rabbit-picture';
import { sexTint } from './sex';

// The page of a rabbit that found a home. Shared links keep working, and
// lead on to rabbits like it.
export async function SoldRabbitPage({
  rabbit,
  forSale,
}: {
  rabbit: SoldRabbit;
  forSale: ShopRabbit[];
}) {
  const t = await getTranslations('SoldPage');
  const tRabbit = await getTranslations('Rabbit');
  // The same breed first.
  const others = forSale
    .toSorted(
      (a, b) =>
        Number(b.breed === rabbit.breed) - Number(a.breed === rabbit.breed),
    )
    .slice(0, 3);

  return (
    <div className="font-sans">
      <section className="bg-meadow">
        <div className="mx-auto flex max-w-(--container-page) flex-col gap-6 px-6 pt-8 pb-16">
          <Link
            href="/rabbits"
            className="inline-flex min-h-11 items-center gap-2 self-start text-small font-bold text-brand"
          >
            <ArrowIcon className="size-4 rotate-180" />
            {tRabbit('back')}
          </Link>
          <div className="grid items-center gap-8 sm:grid-cols-2">
            <div
              className={cn(
                'relative mx-auto grid aspect-square w-full max-w-sm place-items-center overflow-hidden rounded-xl shadow-card',
                sexTint[rabbit.sex],
              )}
            >
              <RabbitPicture
                photos={rabbit.photos}
                coat={rabbit.coat}
                lop={rabbit.lop}
                alt={rabbit.name}
                sizes="24rem"
                artClassName="w-3/4"
              />
            </div>
            <div className="flex min-w-0 flex-col items-start gap-3">
              <p className="rounded-full bg-ink px-4 py-1 text-small font-bold text-white">
                {t('sold')}
              </p>
              <h1 className="font-display text-display">{rabbit.name}</h1>
              <p className="text-body text-muted">
                {t('text', { name: rabbit.name })}
              </p>
            </div>
          </div>
        </div>
      </section>
      <div className="mx-auto flex max-w-(--container-page) flex-col gap-12 px-6 py-16">
        {others.length > 0 && (
          <section>
            <h2 className="mb-6 font-display text-h2">{t('others')}</h2>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((other) => (
                <li key={other.id}>
                  <RabbitCard rabbit={other} />
                </li>
              ))}
            </ul>
          </section>
        )}
        <BreedAlertForm
          breed={
            breeds.some((breed) => breed.name === rabbit.breed)
              ? rabbit.breed
              : ''
          }
        />
      </div>
    </div>
  );
}
