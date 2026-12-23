import { useTranslations } from 'next-intl';
import { sexSymbol, sexTint } from '@/components/rabbits/sex';
import { cn } from '@/lib/cn';

// How many boys and girls a litter has. Nothing until the owner knows.
export function LitterSexes({
  males,
  females,
}: {
  males: number | null;
  females: number | null;
}) {
  const t = useTranslations('Home.upcoming');
  if (!males && !females) return null;

  return (
    <p className="flex flex-wrap gap-2 text-small font-bold">
      {(
        [
          ['male', 'boys', males],
          ['female', 'girls', females],
        ] as const
      ).map(
        ([sex, key, count]) =>
          Boolean(count) && (
            <span
              key={sex}
              className={cn('rounded-full px-3 py-1', sexTint[sex])}
            >
              {sexSymbol[sex]} {t(key, { count: count ?? 0 })}
            </span>
          ),
      )}
    </p>
  );
}
