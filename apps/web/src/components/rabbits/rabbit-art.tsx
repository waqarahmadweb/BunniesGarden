import { cn } from '@/lib/cn';

// A drawn sitting rabbit in the rabbit's coat colour: the placeholder until
// real photos exist. Faces the reading start, so it mirrors in Urdu.
export function RabbitArt({
  coat,
  lop = false,
  className,
}: {
  coat: string;
  lop?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden
      className={cn('rtl:-scale-x-100', className)}
    >
      <ellipse cx="108" cy="184" rx="72" ry="6" className="fill-ink/10" />
      <g style={{ fill: coat }} className="stroke-ink/15" strokeWidth="2">
        {lop ? (
          <ellipse
            cx="92"
            cy="104"
            rx="13"
            ry="30"
            transform="rotate(-18 92 104)"
          />
        ) : (
          <ellipse
            cx="84"
            cy="44"
            rx="11"
            ry="33"
            transform="rotate(10 84 44)"
          />
        )}
        <ellipse cx="116" cy="136" rx="58" ry="46" />
        <ellipse cx="84" cy="178" rx="20" ry="8" />
        <circle cx="72" cy="98" r="34" />
        {lop ? (
          <ellipse
            cx="58"
            cy="110"
            rx="13"
            ry="32"
            transform="rotate(16 58 110)"
          />
        ) : (
          <ellipse
            cx="62"
            cy="42"
            rx="11"
            ry="34"
            transform="rotate(-8 62 42)"
          />
        )}
      </g>
      {!lop && (
        <ellipse
          cx="62"
          cy="44"
          rx="5"
          ry="24"
          transform="rotate(-8 62 44)"
          className="fill-blush"
        />
      )}
      <circle
        cx="170"
        cy="128"
        r="13"
        className="fill-white stroke-ink/15"
        strokeWidth="2"
      />
      <circle cx="58" cy="92" r="4.5" className="fill-ink" />
      <circle cx="59.5" cy="90.5" r="1.4" className="fill-white" />
      <ellipse cx="40" cy="104" rx="4" ry="3" className="fill-accent" />
    </svg>
  );
}
