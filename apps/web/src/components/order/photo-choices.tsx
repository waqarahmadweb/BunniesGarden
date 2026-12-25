import { RabbitPicture } from '@/components/rabbits/rabbit-picture';
import { sexTint } from '@/components/rabbits/sex';
import { CheckIcon } from '@/components/ui/icons';
import type { Photo } from '@/db/schema';
import { cn } from '@/lib/cn';
import type { Sex } from '@/lib/rabbits';

export type Choice = {
  value: string;
  name: string;
  // A short line under the name: the breed, or the day a litter is ready.
  detail: string;
  price?: string;
  // One picture, or a pair's two side by side.
  pictures: { photo?: Photo; coat: string; lop: boolean; sex?: Sex }[];
};

// What can be ordered, as big photo cards to tap. Real radio buttons
// underneath, so keyboards and screen readers get a normal "pick one" list.
export function PhotoChoices({
  id,
  legend,
  choices,
  selected,
  error,
  onSelect,
}: {
  // Also the field's name in the form.
  id: string;
  legend: string;
  choices: Choice[];
  selected: string;
  error: string | null;
  onSelect: (value: string) => void;
}) {
  return (
    // min-w-0: a fieldset grows to fit its content by default, which would
    // let the swipe row widen the whole page on phones.
    <fieldset
      className="min-w-0"
      aria-describedby={error ? `${id}-error` : undefined}
    >
      <legend className="mb-2 text-body font-bold">{legend}</legend>
      {/* Phones: one row to swipe through, so the form stays short. */}
      <div className="-mx-6 flex snap-x scroll-px-6 gap-3 overflow-x-auto px-6 py-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
        {choices.map((choice) => (
          <label
            key={choice.value}
            className="relative flex w-36 shrink-0 cursor-pointer snap-start flex-col rounded-xl bg-card p-3 shadow-card ring-1 ring-border transition-transform duration-(--duration-fast) hover:-translate-y-0.5 has-checked:ring-4 has-checked:ring-brand has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand sm:w-auto"
          >
            <input
              type="radio"
              name={id}
              value={choice.value}
              checked={selected === choice.value}
              onChange={() => onSelect(choice.value)}
              className="peer sr-only"
            />
            <span className="mb-2 flex h-32 overflow-hidden rounded-lg">
              {choice.pictures.map((picture, index) => (
                <span
                  key={index}
                  className={cn(
                    'relative grid min-w-0 flex-1 place-items-center p-2',
                    picture.sex ? sexTint[picture.sex] : 'bg-meadow',
                  )}
                >
                  <RabbitPicture
                    photos={picture.photo ? [picture.photo] : []}
                    coat={picture.coat}
                    lop={picture.lop}
                    alt=""
                    sizes="12rem"
                    artClassName="max-h-full w-full"
                  />
                </span>
              ))}
            </span>
            <span className="text-body font-bold">{choice.name}</span>
            <span className="text-small text-muted">{choice.detail}</span>
            {choice.price && (
              <span className="mt-auto pt-1 font-display text-body font-bold text-brand">
                {choice.price}
              </span>
            )}
            <span
              aria-hidden
              className="absolute end-2 top-2 hidden size-9 place-items-center rounded-full bg-brand text-white shadow-card peer-checked:grid motion-safe:peer-checked:animate-pop"
            >
              <CheckIcon className="size-5" />
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-small font-bold text-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
