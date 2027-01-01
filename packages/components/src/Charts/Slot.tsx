import { useId, type ReactNode } from 'react';

/** A color with the pattern and shape that go with it, so color is never the only difference. */
export interface Slot {
  /** The end of a color token's name, or 'single' for a chart with one group. */
  color: string;
  /** Which pattern and shape, from 0 to 7. */
  index: number;
}

export const slotClass = (slot: Slot) => `superui-chart-slot--${slot.color}`;

/** Solid colors have no pattern, except in high contrast mode. */
const isSolid = (slot: Slot) => slot.index === 0;

/* ─── Patterns ───────────────────────────────────────────────────────────────── */

/* Each repeats every 8 units. The first group is solid. */
const PATTERNS = [
  '',
  'M-2 2L2 -2M0 8L8 0M6 10L10 6',
  'M2 2h.01M6 6h.01',
  'M-2 6L2 10M0 0L8 8M6 -2L10 2',
  'M0 4H8M4 0V8',
  'M0 2H8M0 6H8',
  'M2 0V8M6 0V8',
  'M0 0L8 8M0 8L8 0',
];

const DOTS = 2;
/* The side of one tile of a pattern. The drawings above fill it. */
const TILE = 8;

export const usePatternId = () => {
  const id = useId().replace(/[^\w-]/g, '');
  return (slot: Slot) => `superui-chart-${id}-${slot.color}-${slot.index}`;
};
export type PatternId = ReturnType<typeof usePatternId>;

/** What to put in `fill`. The class of the slot must be on the same element. */
export const slotFill = (slot: Slot, id: PatternId) => (isSolid(slot) ? undefined : `url(#${id(slot)})`);

/** Holds the patterns of one chart. Legends and lists use them too. */
export function PatternDefs({ slots, id }: { slots: Slot[]; id: PatternId }): ReactNode {
  const wanted = new Map(slots.filter((slot) => !isSolid(slot)).map((slot) => [id(slot), slot]));
  if (!wanted.size) return null;
  return (
    <svg className="superui-chart__patterns" aria-hidden="true" focusable="false">
      <defs>
        {Array.from(wanted, ([key, slot]) => (
          <pattern key={key} id={key} width={TILE} height={TILE} patternUnits="userSpaceOnUse">
            <rect width={TILE} height={TILE} className={`superui-chart__fill ${slotClass(slot)}`} />
            <path
              d={PATTERNS[slot.index]}
              className={[
                'superui-chart__pattern',
                slot.index === DOTS && 'superui-chart__pattern--dots',
                slot.color.startsWith('scale') && 'superui-chart__pattern--quiet',
              ]
                .filter(Boolean)
                .join(' ')}
            />
          </pattern>
        ))}
      </defs>
    </svg>
  );
}

/* ─── Shapes ─────────────────────────────────────────────────────────────────── */

/** The corners of a shape with `sides` equal sides, starting at the top. */
const polygon = (sides: number, r: number, turn = 0) =>
  `M${Array.from({ length: sides }, (_, i) => {
    const angle = ((i / sides) * 2 + turn) * Math.PI;
    return `${round(Math.sin(angle) * r)} ${round(-Math.cos(angle) * r)}`;
  }).join('L')}Z`;

/** Two decimals are enough for a screen, and keep the page small. */
export const round = (value: number) => Math.round(value * 100) / 100 + 0;

/* Drawn so that all eight look about as big as each other. */
const SHAPES: ((r: number) => string)[] = [
  (r) => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`,
  (r) => polygon(4, r * 1.25, 0.25),
  (r) => polygon(3, r * 1.4),
  (r) => polygon(4, r * 1.35),
  (r) => cross(r * 1.2, r * 0.45),
  (r) => polygon(3, r * 1.4, 1),
  (r) => polygon(5, r * 1.2),
  (r) => polygon(6, r * 1.2, 1 / 6),
];

const cross = (r: number, half: number) => {
  const [a, b] = [round(r), round(half)];
  return `M${-b} ${-a}H${b}V${-b}H${a}V${b}H${b}V${a}H${-b}V${b}H${-a}V${-b}H${-b}Z`;
};

interface DotProps {
  slot: Slot;
  x: number;
  y: number;
  r: number;
  /** Makes it a circle with a pattern, because sizes of different shapes are hard to compare. */
  bubble?: PatternId;
  className?: string;
}

export function Dot({ slot, x, y, r, bubble, className }: DotProps) {
  return (
    <path
      d={SHAPES[bubble ? 0 : slot.index](r)}
      fill={bubble && slotFill(slot, bubble)}
      transform={`translate(${round(x)} ${round(y)})`}
      className={['superui-chart__dot', bubble && 'superui-chart__dot--bubble', slotClass(slot), className].filter(Boolean).join(' ')}
    />
  );
}

/* ─── Keys ───────────────────────────────────────────────────────────────────── */

export type KeyKind = 'fill' | 'line' | 'dot' | 'bubble';

/** The small mark beside a name, which looks like what it stands for. */
export function SlotKey({ slot, kind, id }: { slot: Slot; kind: KeyKind; id: PatternId }) {
  return (
    <svg
      className={`superui-chart__key superui-chart__key--${kind}`}
      viewBox={kind === 'line' ? '0 0 24 12' : '0 0 12 12'}
      aria-hidden="true"
      focusable="false"
    >
      {kind === 'fill' && (
        <rect width="100%" height="100%" rx={2} className={`superui-chart__fill ${slotClass(slot)}`} fill={slotFill(slot, id)} />
      )}
      {kind === 'line' && <path d="M1 6H23" className={`superui-chart__line ${slotClass(slot)}`} />}
      {kind !== 'fill' && !(kind === 'line' && slot.color === 'rest') && (
        <Dot
          slot={slot}
          x={kind === 'line' ? 12 : 6}
          y={6}
          r={kind === 'bubble' ? 5.5 : 4}
          bubble={kind === 'bubble' ? id : undefined}
        />
      )}
    </svg>
  );
}
