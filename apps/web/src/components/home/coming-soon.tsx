import { useFormatter, useTranslations } from 'next-intl';
import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { ChatIcon } from '@/components/ui/icons';
import { site } from '@/config/site';
import { cn } from '@/lib/cn';
import type { ShopUpcoming } from '@/lib/shop';
import { whatsappLink } from '@/lib/whatsapp';
import type { SiteSettings } from '@/lib/settings';

// Litters on the way: photos, birth date and the day they can be listed, so
// buyers can ask to reserve one early.
export function ComingSoon({
  litters,
  contact,
}: {
  litters: ShopUpcoming[];
  contact: SiteSettings;
}) {
  const t = useTranslations('Home');
  const format = useFormatter();

  if (litters.length === 0) return null;

  return (
    <section
      id="coming-soon"
      className="mx-auto max-w-(--container-page) scroll-mt-16 px-6 py-16"
    >
      <div className="reveal mb-8 flex max-w-2xl flex-col gap-2">
        <h2 className="font-display text-h1">{t('upcoming.title')}</h2>
        <p className="text-body text-muted">{t('upcoming.text')}</p>
      </div>

      <ul className="grid gap-6 md:grid-cols-2">
        {litters.map((litter) => {
          const readyOn = format.dateTime(new Date(litter.readyDate), 'long');
          const reserve = whatsappLink(
            contact.whatsapp,
            t('upcoming.reserveMessage', {
              breed: litter.breed,
              date: readyOn,
              brand: site.name,
            }),
          );

          return (
            <li key={litter.id} className="reveal">
              <article className="group flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-card sm:flex-row">
                <div className="relative h-56 shrink-0 bg-meadow p-6 sm:h-auto sm:min-h-56 sm:w-2/5">
                  <RabbitPicture
                    photos={litter.photos}
                    coat={litter.coat}
                    lop={litter.lop}
                    alt={litter.breed}
                    sizes="(min-width: 640px) 16rem, 100vw"
                    artClassName="mx-auto h-full max-w-full motion-safe:group-hover:animate-hop"
                  />
                  <span className="absolute start-3 top-3 rounded-full bg-ink px-3 py-1 text-tiny font-bold text-white">
                    {litter.readyNow
                      ? t('upcoming.readyNow')
                      : t('upcoming.readyIn', {
                          time: t('duration', litter.readyIn),
                        })}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-5">
                  <div>
                    <h3 className="font-display text-h2">{litter.breed}</h3>
                    <p className="text-small font-bold text-brand">
                      {t('upcoming.babies', { count: litter.count })}
                    </p>
                    {/* Only once the owner knows them. */}
                    {(litter.males || litter.females) && (
                      <p className="mt-2 flex flex-wrap gap-2 text-small font-bold">
                        {Boolean(litter.males) && (
                          <span
                            className={cn(
                              'rounded-full px-3 py-1',
                              sexTint.male,
                            )}
                          >
                            {sexSymbol.male}{' '}
                            {t('upcoming.boys', { count: litter.males ?? 0 })}
                          </span>
                        )}
                        {Boolean(litter.females) && (
                          <span
                            className={cn(
                              'rounded-full px-3 py-1',
                              sexTint.female,
                            )}
                          >
                            {sexSymbol.female}{' '}
                            {t('upcoming.girls', {
                              count: litter.females ?? 0,
                            })}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  <p className="text-body text-muted">{litter.note}</p>
                  <ul className="flex flex-wrap gap-2 text-small">
                    <li className="rounded-full bg-chip px-3 py-1">
                      {t('upcoming.born', {
                        date: format.dateTime(
                          new Date(litter.birthDate),
                          'long',
                        ),
                      })}{' '}
                      · {t('rabbit.age', litter.age)}
                    </li>
                    <li className="rounded-full bg-accent-soft px-3 py-1 font-bold">
                      {t('upcoming.readyOn', { date: readyOn })}
                    </li>
                  </ul>
                  <a
                    href={reserve}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex items-center justify-center gap-2 self-start rounded-full bg-whatsapp px-5 py-3 text-body font-bold text-white transition-transform duration-(--duration-fast) hover:-translate-y-0.5"
                  >
                    <ChatIcon className="size-5" />
                    {t('upcoming.reserve')}
                  </a>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
