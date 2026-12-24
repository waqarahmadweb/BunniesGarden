// Small drawings of what comes free with a rabbit, in the style of RabbitArt.
// Decorative: the name is written beside each one.

// The travel box, with air holes and a pair of ears looking out.
export function BoxArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <ellipse cx="100" cy="180" rx="74" ry="7" className="fill-ink/10" />
      <g className="fill-white stroke-ink/20" strokeWidth="2">
        <ellipse cx="84" cy="50" rx="11" ry="34" transform="rotate(-8 84 50)" />
        <ellipse
          cx="114"
          cy="50"
          rx="11"
          ry="34"
          transform="rotate(8 114 50)"
        />
      </g>
      <g className="fill-blush">
        <ellipse cx="84" cy="52" rx="5" ry="23" transform="rotate(-8 84 52)" />
        <ellipse cx="114" cy="52" rx="5" ry="23" transform="rotate(8 114 52)" />
      </g>
      {/* The open flaps behind, then the box itself */}
      <path d="M36 86 58 64h84l22 22Z" className="fill-cardboard-deep" />
      <path d="M36 86 16 70l22-12 20 6Z" className="fill-cardboard" />
      <path d="m164 86 20-16-22-12-20 6Z" className="fill-cardboard" />
      <path
        d="M36 86h128v82a8 8 0 0 1-8 8H44a8 8 0 0 1-8-8Z"
        className="fill-cardboard"
      />
      <path d="M36 86h128v14H36Z" className="fill-ink/10" />
      <g className="fill-cardboard-deep">
        <circle cx="56" cy="122" r="6" />
        <circle cx="56" cy="144" r="6" />
        <circle cx="144" cy="122" r="6" />
        <circle cx="144" cy="144" r="6" />
      </g>
      <circle cx="100" cy="136" r="25" className="fill-white" />
      <path
        d="M100 150s-14-8-14-18a7.6 7.6 0 0 1 14-4 7.6 7.6 0 0 1 14 4c0 10-14 18-14 18Z"
        className="fill-error"
      />
    </svg>
  );
}

// A sack of feed with a carrot on it, and a full bowl in front.
export function FeedArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <ellipse cx="100" cy="180" rx="74" ry="7" className="fill-ink/10" />
      <path
        d="M52 48c10 8 86 8 96 0 12 34 14 92 6 124-1 4-4 6-8 6H54c-4 0-7-2-8-6-8-32-6-90 6-124Z"
        className="fill-brand"
      />
      <path
        d="M52 48c-6-10-4-20 2-26 16 7 76 7 92 0 6 6 8 16 2 26-14 8-82 8-96 0Z"
        className="fill-brand"
      />
      <path
        d="M52 48c14 8 82 8 96 0v7c-14 8-82 8-96 0Z"
        className="fill-straw"
      />
      <circle cx="100" cy="100" r="33" className="fill-white" />
      <path
        d="M96 84c10-6 22 6 16 16-6 9-20 20-32 24 3-13 8-33 16-40Z"
        className="fill-carrot"
      />
      <path
        d="M112 86c-2-8 2-14 7-17M113 87c4-8 10-10 16-9M113 88c7-3 12-1 16 3"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        className="stroke-success"
      />
      <g className="fill-cardboard-deep">
        <ellipse cx="80" cy="146" rx="9" ry="6" />
        <ellipse cx="97" cy="141" rx="9" ry="6" />
        <ellipse cx="114" cy="142" rx="9" ry="6" />
        <ellipse cx="127" cy="147" rx="8" ry="6" />
        <ellipse cx="104" cy="149" rx="10" ry="6" />
      </g>
      <path
        d="M58 148h84c0 20-12 32-26 32H84c-14 0-26-12-26-32Z"
        className="fill-sky stroke-ink/20"
        strokeWidth="2"
      />
    </svg>
  );
}

// A bundle of hay tied with a ribbon.
export function HayArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className}>
      <ellipse cx="100" cy="180" rx="66" ry="7" className="fill-ink/10" />
      <g fill="none" strokeLinecap="round" strokeWidth="9">
        <path
          d="M100 118C76 90 52 62 34 50M100 118C84 82 70 52 60 28M100 118C98 76 98 46 98 18M100 118c14-38 30-68 42-90M100 118c26-28 48-52 66-66M100 112c-18 26-34 46-50 64M100 112c-6 26-14 46-22 66M100 112c2 26 4 46 6 66M100 112c10 26 22 46 34 64M100 112c20 22 38 42 54 58"
          className="stroke-straw-deep"
        />
        <path
          d="M100 118C80 84 60 58 46 38M100 118C92 78 84 48 78 22M100 118c6-42 14-70 20-94M100 118c22-34 40-58 56-76M100 112c-12 26-24 48-36 66M100 112c-2 26-6 46-14 68M100 112c6 26 14 46 20 66M100 112c16 26 30 44 44 62"
          className="stroke-straw"
        />
        <path
          d="M100 118C86 84 74 56 68 34M100 118c10-40 20-66 32-88M100 112c-8 28-18 46-28 64M100 112c12 28 22 46 30 62"
          strokeWidth="4"
          className="stroke-success/70"
        />
      </g>
      <rect
        x="72"
        y="102"
        width="56"
        height="20"
        rx="10"
        className="fill-brand"
      />
      <path
        d="M100 112c-10-18-30-18-30-6s20 14 30 6Zm0 0c10-18 30-18 30-6s-20 14-30 6Z"
        className="fill-brand stroke-white"
        strokeWidth="3"
      />
      <circle cx="100" cy="111" r="7" className="fill-white" />
    </svg>
  );
}
