'use client';

// BlurText from React Bits (reactbits.dev), MIT + Commons Clause licence. Adapted for this site:
// the same effects and timing, played with the browser's Web Animations API instead of an
// animation library, so the component adds almost nothing to the page weight.

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

type Easing = string | number[];

type Snapshot = Record<string, string | number>;
type Phase = 'from' | 'in' | 'rest';

export type BlurTextEffect = 'blur' | 'zoom' | 'tilt' | 'focus' | 'drift';
export type BlurTextStaggerFrom = 'start' | 'center' | 'end' | 'random';
export type BlurTextTrigger = 'view' | 'load';

type BlurTextProps = {
  text?: string;
  /** Element to render, so the text can be a real heading. */
  as?: 'p' | 'h1' | 'h2' | 'h3';
  delay?: number;
  className?: string;
  animateBy?: 'words' | 'letters';
  direction?: 'top' | 'bottom' | 'left' | 'right';
  threshold?: number;
  rootMargin?: string;
  onAnimationComplete?: () => void;
  stepDuration?: number;
  blur?: number;
  distance?: number;
  effect?: BlurTextEffect;
  staggerFrom?: BlurTextStaggerFrom;
  trigger?: BlurTextTrigger;
};

interface EffectConfig {
  from: Snapshot;
  steps: Snapshot[];
  exit: Snapshot;
  times: number[];
  fade: Easing;
  bounce: number | null;
  settle: number;
  origin?: { originX: number; originY: number };
  exitEase: Easing;
}

interface Piece {
  word: number;
  content: string;
  key: string;
}

const AXES: Record<NonNullable<BlurTextProps['direction']>, ['x' | 'y', number]> = {
  top: ['y', -1],
  bottom: ['y', 1],
  left: ['x', -1],
  right: ['x', 1]
};

const EASE_OUT: Easing = [0.33, 1, 0.68, 1];
const EASE_IN_OUT: Easing = [0.65, 0, 0.35, 1];
const EASE_IN: Easing = [0.55, 0, 0.9, 0.45];

const blurTo = (px: number) => `blur(${Math.max(0, px)}px)`;

const buildEffect = (
  effect: BlurTextEffect,
  direction: NonNullable<BlurTextProps['direction']>,
  blur: number,
  distance: number
): EffectConfig => {
  const [axis, sign] = AXES[direction] || AXES.top;
  const b = Math.max(0, blur);
  const d = distance;

  if (effect === 'zoom') {
    return {
      from: { filter: blurTo(b * 1.2), opacity: 0, scale: 1.4, [axis]: sign * d * 0.35 },
      steps: [
        { filter: blurTo(b * 0.2), opacity: 0.9, scale: 0.97, [axis]: -sign * d * 0.03 },
        { filter: blurTo(0), opacity: 1, scale: 1, [axis]: 0 }
      ],
      exit: { filter: blurTo(b), opacity: 0, scale: 0.82, [axis]: -sign * d * 0.2 },
      times: [0, 0.6, 1],
      fade: EASE_OUT,
      bounce: 0.25,
      settle: 0.5,
      exitEase: EASE_IN
    };
  }

  if (effect === 'tilt') {
    const rotate = axis === 'y' ? 'rotateX' : 'rotateY';
    const lean = axis === 'y' ? -sign : sign;
    return {
      from: { filter: blurTo(b), opacity: 0, [rotate]: lean * 55, [axis]: sign * d * 0.5, transformPerspective: 600 },
      steps: [
        {
          filter: blurTo(b * 0.15),
          opacity: 0.95,
          [rotate]: -lean * 8,
          [axis]: -sign * d * 0.04,
          transformPerspective: 600
        },
        { filter: blurTo(0), opacity: 1, [rotate]: 0, [axis]: 0, transformPerspective: 600 }
      ],
      exit: { filter: blurTo(b), opacity: 0, [rotate]: -lean * 40, [axis]: -sign * d * 0.3, transformPerspective: 600 },
      times: [0, 0.6, 1],
      fade: EASE_OUT,
      bounce: 0.3,
      settle: 0.8,
      origin: { originX: axis === 'x' ? (sign < 0 ? 0 : 1) : 0.5, originY: axis === 'y' ? (sign < 0 ? 0 : 1) : 0.5 },
      exitEase: EASE_IN
    };
  }

  if (effect === 'focus') {
    const soft: Snapshot = { filter: blurTo(b * 1.4), opacity: 0.32, scale: 1.12 };
    return {
      from: soft,
      steps: [
        { filter: blurTo(b * 0.1), opacity: 0.95, scale: 0.995 },
        { filter: blurTo(0), opacity: 1, scale: 1 }
      ],
      exit: soft,
      times: [0, 0.72, 1],
      fade: EASE_IN_OUT,
      bounce: null,
      settle: 1,
      exitEase: EASE_IN_OUT
    };
  }

  if (effect === 'drift') {
    const h = direction === 'right' ? 1 : -1;
    const v = axis === 'y' ? sign : 0;
    return {
      from: { filter: blurTo(b), opacity: 0, x: h * d * 1.6, y: v * d * 0.3, skewX: h * 28 },
      steps: [
        { filter: blurTo(b * 0.15), opacity: 0.95, x: -h * d * 0.06, y: 0, skewX: -h * 7 },
        { filter: blurTo(0), opacity: 1, x: 0, y: 0, skewX: 0 }
      ],
      exit: { filter: blurTo(b), opacity: 0, x: -h * d * 1.2, y: -v * d * 0.2, skewX: h * 20 },
      times: [0, 0.62, 1],
      fade: EASE_OUT,
      bounce: 0.3,
      settle: 0.55,
      exitEase: EASE_IN
    };
  }

  return {
    from: { filter: blurTo(b), opacity: 0, [axis]: sign * d },
    steps: [
      { filter: blurTo(b / 2), opacity: 0.5, [axis]: (-sign * d) / 10 },
      { filter: blurTo(0), opacity: 1, [axis]: 0 }
    ],
    exit: { filter: blurTo(b), opacity: 0, [axis]: -sign * d * 0.6 },
    times: [0, 0.5, 1],
    fade: 'linear',
    bounce: 0.35,
    settle: 0.5,
    exitEase: EASE_IN
  };
};

const buildRanks = (count: number, staggerFrom: BlurTextStaggerFrom, seedText: string): number[] => {
  const ranks = Array.from({ length: count }, (_, i) => i);
  if (staggerFrom === 'end') return ranks.map(i => count - 1 - i);
  if (staggerFrom === 'center') {
    const mid = (count - 1) / 2;
    const offset = count % 2 === 0 ? 0.5 : 0;
    return ranks.map(i => Math.abs(i - mid) - offset);
  }
  if (staggerFrom === 'random') {
    let seed = 2166136261;
    for (let i = 0; i < seedText.length; i++) seed = Math.imul(seed ^ seedText.charCodeAt(i), 16777619) >>> 0;
    const next = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const order = ranks.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    order.forEach((piece, rank) => {
      ranks[piece] = rank;
    });
  }
  return ranks;
};

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const toCss = (snap: Snapshot): Keyframe => {
  const n = (k: string) => Number(snap[k]);
  const t: string[] = [];
  if (snap.transformPerspective !== undefined) t.push(`perspective(${n('transformPerspective')}px)`);
  if (snap.x !== undefined) t.push(`translateX(${n('x')}px)`);
  if (snap.y !== undefined) t.push(`translateY(${n('y')}px)`);
  if (snap.scale !== undefined) t.push(`scale(${n('scale')})`);
  if (snap.rotateX !== undefined) t.push(`rotateX(${n('rotateX')}deg)`);
  if (snap.rotateY !== undefined) t.push(`rotateY(${n('rotateY')}deg)`);
  if (snap.skewX !== undefined) t.push(`skewX(${n('skewX')}deg)`);
  const frame: Keyframe = {};
  if (t.length) frame.transform = t.join(' ');
  if (snap.filter !== undefined) frame.filter = String(snap.filter);
  if (snap.opacity !== undefined) frame.opacity = n('opacity');
  return frame;
};

const toEasing = (e: Easing) =>
  Array.isArray(e) ? `cubic-bezier(${e.join(', ')})` : e === 'linear' ? 'linear' : e === 'easeIn' ? 'ease-in' : e === 'easeInOut' ? 'ease-in-out' : 'ease-out';

const BlurText = ({
  text = '',
  as: Tag = 'p',
  delay = 200,
  className = '',
  animateBy = 'words',
  direction = 'top',
  threshold = 0.1,
  rootMargin = '0px',
  onAnimationComplete,
  stepDuration = 0.35,
  blur = 10,
  distance = 50,
  effect = 'blur',
  staggerFrom = 'start',
  trigger = 'view'
}: BlurTextProps) => {
  const ref = useRef<HTMLHeadingElement>(null);
  const pieceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [phase, setPhase] = useState<Phase>(trigger === 'load' ? 'in' : 'from');
  const completeRef = useRef(onAnimationComplete);
  completeRef.current = onAnimationComplete;

  const fx = useMemo(() => buildEffect(effect, direction, blur, distance), [effect, direction, blur, distance]);
  const words = useMemo(() => text.split(' '), [text]);

  const pieces = useMemo<Piece[]>(() => {
    const list: Piece[] = [];
    words.forEach((word, w) => {
      const isLast = w === words.length - 1;
      if (animateBy === 'words') {
        list.push({ word: w, content: isLast ? word : `${word}\u00A0`, key: `word-${w}` });
        return;
      }
      Array.from(word).forEach((char, c) => list.push({ word: w, content: char, key: `char-${w}-${c}` }));
      if (!isLast) list.push({ word: w, content: '\u00A0', key: `space-${w}` });
    });
    return list;
  }, [words, animateBy]);

  const groups = useMemo(() => {
    const list: number[][] = words.map(() => []);
    pieces.forEach((piece, index) => list[piece.word].push(index));
    return list;
  }, [words, pieces]);

  const ranks = useMemo(() => buildRanks(pieces.length, staggerFrom, text), [pieces.length, staggerFrom, text]);

  // Start when scrolled into view; people who prefer less motion get the final text at once.
  useEffect(() => {
    if (phase !== 'from') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPhase('rest');
      return undefined;
    }
    const element = ref.current;
    if (!element) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPhase('in');
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [phase, threshold, rootMargin]);

  // Runs before paint, so the pieces never flash in their final state.
  useIsoLayoutEffect(() => {
    if (phase !== 'in') return undefined;
    const frames = [fx.from, ...fx.steps].map(toCss);
    frames.forEach((frame, i) => (frame.offset = fx.times[i] ?? i / (frames.length - 1)));
    const duration = stepDuration * fx.steps.length * Math.max(1, fx.settle * 2.2) * 1000;
    const stagger = Math.max(0, delay);
    const animations = pieceRefs.current
      .map((el, i) =>
        el?.animate(frames, { duration, delay: ranks[i] * stagger, easing: toEasing(fx.fade), fill: 'both' })
      )
      .filter((a): a is Animation => Boolean(a));
    let done = false;
    Promise.all(animations.map(a => a.finished))
      .then(() => {
        if (done) return;
        animations.forEach(a => a.cancel());
        setPhase('rest');
        completeRef.current?.();
      })
      .catch(() => {});
    return () => {
      done = true;
      animations.forEach(a => a.cancel());
    };
  }, [phase, fx, ranks, delay, stepDuration]);

  const initial = phase === 'from' ? (toCss(fx.from) as React.CSSProperties) : undefined;

  return (
    <Tag ref={ref} className={`blur-text flex flex-wrap ${className}`}>
      {animateBy === 'letters' && <span className="sr-only select-none">{text}</span>}
      {groups.map((indices, w) => (
        <span key={`word-${w}`} className="inline-flex">
          {indices.map(index => (
            <span
              key={pieces[index].key}
              ref={node => {
                pieceRefs.current[index] = node;
              }}
              aria-hidden={animateBy === 'letters' ? 'true' : undefined}
              className="inline-block"
              style={initial}
            >
              {pieces[index].content}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
};

export default BlurText;
