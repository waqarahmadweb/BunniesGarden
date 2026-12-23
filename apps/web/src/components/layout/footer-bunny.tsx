'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { HeartIcon, StarIcon } from '@/components/ui/icons';
import { coats } from '@/config/coats';
import { cn } from '@/lib/cn';

// The grass edge of the footer, as its drawing has it: two waves over the
// width, in a strip 48 pixels high that starts 44 above the footer.
const grassAt = (part: number) =>
  ((30 - 16.5 * Math.sin(part * Math.PI * 4)) / 60) * 48 - 44;

const between = (low: number, high: number) =>
  low + Math.random() * (high - low);
const clamp = (part: number) => Math.min(1, Math.max(0, part));

type Trick = { frames: Keyframe[]; duration: number };
const turn = (...angles: number[]) =>
  angles.map((angle) => ({ rotate: `${angle}deg` }));
const lift = (...heights: number[]) =>
  heights.map((height) => ({ translate: `0 ${-height}%` }));

// One tap: one of these at random, never the same twice in a row.
const tricks: Trick[] = [
  // A big jump.
  { frames: lift(0, 60, 0), duration: 520 },
  // Three small jumps.
  { frames: lift(0, 25, 0, 25, 0, 25, 0), duration: 750 },
  // A wiggle.
  { frames: turn(0, -12, 12, -10, 10, 0), duration: 600 },
  // Standing up to look around.
  {
    frames: [
      { rotate: '0deg', offset: 0 },
      { rotate: '32deg', offset: 0.25 },
      { rotate: '26deg', offset: 0.5 },
      { rotate: '32deg', offset: 0.75 },
      { rotate: '0deg', offset: 1 },
    ],
    duration: 1100,
  },
  // Flopping on its side, as happy rabbits do, and getting up again.
  {
    frames: [
      { rotate: '0deg', translate: '0 0', offset: 0 },
      { rotate: '80deg', translate: '0 12%', offset: 0.2 },
      { rotate: '80deg', translate: '0 12%', offset: 0.75 },
      { rotate: '0deg', translate: '0 0', offset: 1 },
    ],
    duration: 1500,
  },
  // A shiver from nose to tail.
  {
    frames: [0, 4, -4, 4, -4, 4, -4, 0].map((push) => ({
      translate: `${push}% 0`,
    })),
    duration: 450,
  },
];
// A double tap: always a somersault.
const somersault: Trick = {
  frames: [
    { translate: '0 0', rotate: '0deg' },
    { translate: '0 -80%', rotate: '180deg' },
    { translate: '0 0', rotate: '360deg' },
  ],
  duration: 700,
};

const bitIcons = { heart: HeartIcon, star: StarIcon };
type Bit = { id: number; kind: keyof typeof bitIcons; at: number };

// A lop rabbit living on the footer's grass. It hops about and comes to the
// mouse. A tap brings a random trick, a double tap a somersault, holding it
// is cuddling, and many quick taps send it running up and down. A tap on the
// green drops a carrot, which it eats. It rests while nobody can see it, and
// for people who ask for less motion.
export function FooterBunny() {
  const t = useTranslations('Footer');
  const meadow = useRef<HTMLDivElement>(null);
  const bunny = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLSpanElement>(null);
  const carrotBox = useRef<HTMLSpanElement>(null);
  const [bits, setBits] = useState<Bit[]>([]);
  const [cuddled, setCuddled] = useState(false);

  useEffect(() => {
    const field = meadow.current;
    const animal = bunny.current;
    const shape = body.current;
    const treat = carrotBox.current;
    const footer = field?.closest('footer');
    if (!field || !animal || !shape || !treat || !footer) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    let stopped = false;
    let inView = false;
    let place = 0.15;
    let mouse: { part: number; at: number } | null = null;
    let carrot: number | null = null;
    let laps = 0;
    let last = -1;
    let taps: number[] = [];
    // The hold: waiting to start, then hearts until it is let go.
    let holdTimer: ReturnType<typeof setTimeout> | undefined;
    let cuddle: ReturnType<typeof setInterval> | undefined;
    let wasHeld = false;
    let current: Animation | undefined;
    let nextId = 0;

    // Waits, unless something happens first.
    let nudge = () => {};
    const pause = (ms: number) =>
      new Promise<void>((done) => {
        const timer = setTimeout(done, ms);
        nudge = () => {
          clearTimeout(timer);
          done();
        };
      });

    const room = () => Math.max(1, field.clientWidth - animal.offsetWidth);
    // Where it sits for a place from 0 (one end) to 1: paws on the grass.
    const spot = (part: number, lift = 0) => {
      const x = part * room();
      const paws = grassAt((x + animal.offsetWidth / 2) / field.clientWidth);
      return `${x}px ${paws - animal.offsetHeight + 6 - lift}px`;
    };
    const settle = () => {
      animal.style.translate = spot(place);
      if (carrot !== null) {
        treat.style.translate = `${carrot * field.clientWidth - treat.offsetWidth / 2}px ${grassAt(carrot) - treat.offsetHeight + 4}px`;
      }
    };
    // The drawing looks left; turn it to where it is going.
    const face = (right: boolean) => {
      shape.style.scale = right ? '-1 1' : '1 1';
    };
    const show = (kind: Bit['kind']) => {
      nextId += 1;
      const bit = { id: nextId, kind, at: 15 + (nextId % 3) * 25 };
      setBits((list) => [...list.slice(-7), bit]);
    };
    // A new trick takes over from the one before.
    const perform = ({ frames, duration }: Trick) => {
      current?.cancel();
      current = shape.animate(frames, { duration, easing: 'ease-in-out' });
    };

    const hop = async (to: number, duration: number) => {
      face(to > place);
      const from = place;
      place = to;
      const jump = animal.animate(
        [
          { translate: spot(from) },
          { translate: spot((from + to) / 2, 26) },
          { translate: spot(to) },
        ],
        { duration, easing: 'ease-in-out' },
      );
      settle();
      await jump.finished.catch(() => {});
    };
    // Hops towards a place, a few at a time, or all the way when it runs.
    // Stops early when a carrot falls somewhere else.
    const go = async (goal: number, running: boolean) => {
      const seen = carrot;
      const stride = (running ? 95 : 52) / room();
      for (let hops = 0; hops < (running ? 40 : 5); hops += 1) {
        const left = goal - place;
        if (stopped || cuddle || carrot !== seen || Math.abs(left) < 0.004)
          return;
        await hop(
          clamp(place + Math.sign(left) * Math.min(stride, Math.abs(left))),
          running ? 230 : 380,
        );
        await pause(running ? 10 : 90);
      }
    };

    const eat = async () => {
      const wanted = carrot;
      if (wanted === null) return;
      const middle = wanted * field.clientWidth - animal.offsetWidth / 2;
      // Stops beside the carrot, with its nose over it.
      const fromLeft = place * room() < middle;
      await go(clamp((middle + (fromLeft ? -34 : 34)) / room()), true);
      if (stopped || carrot !== wanted) return;
      face(fromLeft);
      treat.animate(
        [{ scale: 1 }, { scale: 0.7 }, { scale: 0.35 }, { scale: 0 }],
        {
          duration: 1100,
          easing: 'steps(3, jump-start)',
        },
      );
      await shape
        .animate(
          [0, 5, 0, 5, 0, 5, 0].map((dip) => ({ translate: `0 ${dip}%` })),
          { duration: 1100 },
        )
        .finished.catch(() => {});
      if (carrot !== wanted) return;
      carrot = null;
      treat.style.opacity = '0';
      show('heart');
      show('heart');
    };

    const live = async () => {
      while (!stopped) {
        const near = mouse && Date.now() - mouse.at < 2500 ? mouse : null;
        await pause(
          laps > 0 || carrot !== null || near ? 250 : between(1200, 3500),
        );
        if (stopped || !inView || document.hidden || calm.matches) continue;
        if (cuddle) continue;
        if (laps > 0) {
          laps -= 1;
          await go(place > 0.5 ? 0 : 1, true);
          if (laps === 0) show('star');
        } else if (carrot !== null) {
          await eat();
        } else {
          await go(near ? near.part : between(0, 1), false);
        }
      }
    };

    const tap = () => {
      // Letting go after a cuddle also counts as a click.
      if (wasHeld) {
        wasHeld = false;
        return;
      }
      show('heart');
      if (calm.matches) return;
      const now = Date.now();
      const isDouble = now - (taps.at(-1) ?? 0) < 350;
      taps = [...taps.filter((at) => now - at < 2000), now];
      if (taps.length >= 5) {
        // Too much joy: it runs up and down.
        taps = [];
        laps = 3;
        show('star');
        nudge();
      } else if (isDouble) {
        show('star');
        perform(somersault);
      } else {
        // Any but the last one.
        const step = 1 + Math.floor(Math.random() * (tricks.length - 1));
        last = last < 0 ? step : (last + step) % tricks.length;
        perform(tricks[last]);
      }
    };
    const onPress = () => {
      wasHeld = false;
      clearTimeout(holdTimer);
      holdTimer = setTimeout(() => {
        wasHeld = true;
        setCuddled(true);
        show('heart');
        cuddle = setInterval(() => show('heart'), 350);
        if (calm.matches) return;
        // Leaning in and swaying, for as long as it is held.
        current?.cancel();
        current = shape.animate(turn(0, 6, 0, -4, 0), {
          duration: 1400,
          iterations: Infinity,
          easing: 'ease-in-out',
        });
      }, 450);
    };
    const onRelease = () => {
      clearTimeout(holdTimer);
      if (!cuddle) return;
      clearInterval(cuddle);
      cuddle = undefined;
      current?.cancel();
      setCuddled(false);
      if (!calm.matches) perform(tricks[0]);
    };
    // A long press on a phone would open the browser's own menu.
    const onMenu = (event: Event) => event.preventDefault();
    const drop = (event: MouseEvent) => {
      if (calm.matches) return;
      const { left, width } = field.getBoundingClientRect();
      carrot = clamp((event.clientX - left) / width);
      settle();
      treat.style.opacity = '1';
      treat.animate(
        [
          { translate: `${carrot * width - treat.offsetWidth / 2}px -160px` },
          {},
        ],
        {
          duration: 420,
          easing: 'cubic-bezier(0.5, 0, 0.8, 1)',
        },
      );
      nudge();
    };
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (animal.contains(target)) tap();
      else if (!target.closest('a, button')) drop(event);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const x = event.clientX - field.getBoundingClientRect().left;
      mouse = {
        part: clamp((x - animal.offsetWidth / 2) / room()),
        at: Date.now(),
      };
    };
    const watch = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
    });
    const size = new ResizeObserver(settle);

    settle();
    watch.observe(footer);
    size.observe(field);
    footer.addEventListener('pointermove', onMove);
    footer.addEventListener('click', onClick);
    animal.addEventListener('pointerdown', onPress);
    animal.addEventListener('contextmenu', onMenu);
    // Anywhere: the finger may have slid off by then.
    window.addEventListener('pointerup', onRelease);
    window.addEventListener('pointercancel', onRelease);
    void live();
    return () => {
      stopped = true;
      nudge();
      watch.disconnect();
      size.disconnect();
      footer.removeEventListener('pointermove', onMove);
      footer.removeEventListener('click', onClick);
      animal.removeEventListener('pointerdown', onPress);
      animal.removeEventListener('contextmenu', onMenu);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      clearTimeout(holdTimer);
      clearInterval(cuddle);
    };
  }, []);

  return (
    // Always left to right: it is a picture, and its places are measured.
    <div ref={meadow} dir="ltr" className="absolute inset-x-4 top-0 h-0">
      <span
        ref={carrotBox}
        aria-hidden
        className="pointer-events-none absolute start-0 top-0 size-8 opacity-0"
      >
        <svg viewBox="0 0 40 40" className="size-full">
          <path
            d="M20 14c-2-6-8-9-8-9s1 5 4 9M20 14c0-6 1-11 1-11s4 5 2 11M21 14c3-5 9-7 9-7s-2 5-6 9"
            className="fill-success"
          />
          <path
            d="M12 15c5-4 12-4 16 0 2 6-4 17-8 22-4-5-10-16-8-22Z"
            className="fill-accent"
          />
          <path
            d="M14 21h6M21 26h5M16 30h4"
            strokeWidth="1.6"
            strokeLinecap="round"
            className="stroke-white/70"
          />
        </svg>
      </span>
      <button
        ref={bunny}
        type="button"
        aria-label={t('pet')}
        className="group absolute start-0 top-0 size-20 touch-manipulation rounded-full select-none"
      >
        <span ref={body} className="block size-full">
          {/* Squeezes a little under the finger. */}
          <svg
            viewBox="0 0 200 200"
            aria-hidden
            className="size-full origin-bottom transition-transform duration-(--duration-fast) group-active:scale-x-110 group-active:scale-y-85"
          >
            <g
              style={{ fill: coats[3] }}
              className="stroke-ink/15"
              strokeWidth="2"
            >
              <circle cx="172" cy="132" r="15" className="fill-white" />
              <ellipse
                cx="94"
                cy="102"
                rx="13"
                ry="31"
                className="origin-top transform-fill motion-safe:animate-ear"
              />
              <ellipse cx="116" cy="138" rx="58" ry="46" />
              <ellipse cx="136" cy="174" rx="30" ry="13" />
              <ellipse cx="80" cy="180" rx="20" ry="9" />
              <circle cx="72" cy="98" r="35" />
              <ellipse
                cx="60"
                cy="112"
                rx="14"
                ry="34"
                className="origin-top transform-fill motion-safe:animate-ear"
              />
            </g>
            {cuddled ? (
              <path
                d="M45 91q6 5 12 0"
                fill="none"
                strokeWidth="3"
                strokeLinecap="round"
                className="stroke-ink"
              />
            ) : (
              <g className="origin-center transform-fill motion-safe:animate-blink">
                <circle cx="51" cy="90" r="5" className="fill-ink" />
                <circle cx="52.5" cy="88" r="1.6" className="fill-white" />
              </g>
            )}
            <ellipse
              cx="37"
              cy="103"
              rx="4.5"
              ry="3.5"
              className="fill-accent"
            />
            <circle cx="50" cy="112" r="6" className="fill-blush" />
          </svg>
        </span>
        {bits.map(({ id, kind, at }) => {
          const Icon = bitIcons[kind];
          return (
            <span
              key={id}
              aria-hidden
              onAnimationEnd={() =>
                setBits((list) => list.filter((bit) => bit.id !== id))
              }
              style={{ insetInlineStart: `${at}%` }}
              className={cn(
                'pointer-events-none absolute top-0 animate-drift',
                kind === 'heart' && 'text-error',
                kind === 'star' && 'text-accent',
              )}
            >
              <Icon className="size-6 fill-current" />
            </span>
          );
        })}
      </button>
    </div>
  );
}
