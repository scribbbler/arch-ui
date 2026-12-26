import { forwardRef, useCallback } from 'react';
import { createFlip, lineHeightOf } from './Axis';
import { ChartFrame, mergeLabels, type ChartBaseProps } from './ChartFrame';
import { readCell, readText, toNumber, type ChartRow, type ChartSeries } from './data';
import { withUnit } from './describe';
import { amountOf, placeStops, planFlow, type Flow } from './flow';
import { useNumbers } from './format';
import { fitPlate, Plate, type PlateText } from './Plate';
import type { DetailRow, Drawing, Place } from './Plot';
import { round, usePatternId } from './Slot';
import type { PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SankeyChartProps extends ChartBaseProps {
  /** REQUIRED. One object for each band: from where, to where, and how much. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the step where a band starts. */
  from: string;
  /** What to call that column in the table. Defaults to `from`. */
  fromName?: string;
  /** REQUIRED. The column with the step where a band ends. The same name in both columns is the same step. */
  to: string;
  /** What to call that column in the table. Defaults to `to`. */
  toName?: string;
  /** REQUIRED. The column with the numbers that set how thick each band is. */
  y: string | ChartSeries;
}

interface Point {
  x: number;
  y: number;
}

/** How far down a band has moved, for how far along it is. Both from 0 to 1. */
function curveAt(along: number): number {
  let [low, high] = [0, 1];
  for (let i = 0; i < 12; i++) {
    const t = (low + high) / 2;
    if (1.5 * t * (1 - t) + t * t * t < along) low = t;
    else high = t;
  }
  return 3 * low * low - 2 * low * low * low;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SankeyChart
 *
 * Shows where amounts come from and where they go, as bands between steps.
 * A thicker band is a larger amount.
 *
 * @example
 * <SankeyChart
 *   title="From visit to class"
 *   summary="Most people who book come from the website."
 *   data={[
 *     { from: 'Website', to: 'Booked', people: 120 },
 *     { from: 'Walked in', to: 'Booked', people: 40 },
 *     { from: 'Booked', to: 'Came to class', people: 145 },
 *     { from: 'Booked', to: 'Canceled', people: 15 },
 *   ]}
 *   from="from"
 *   to="to"
 *   y="people"
 *   unit="people"
 * />
 */
export const SankeyChart = forwardRef<HTMLElement, SankeyChartProps>(function SankeyChart(
  { data, from, fromName = from, to, toName = to, y, format, unit, locale, labels: ownLabels, ...frame },
  ref
) {
  const labels = mergeLabels(ownLabels);
  const numbers = useNumbers(format, locale);
  const patternId = usePatternId();

  const column = typeof y === 'string' ? { key: y } : y;
  const rows = data.map((row) => ({ from: readText(row, from), to: readText(row, to), value: toNumber(readCell(row, column.key)) }));
  /* A band needs both ends and an amount. The table still lists the rest. */
  const flows = rows.filter((row): row is Flow => Boolean(row.from && row.to) && row.value !== null && row.value > 0);

  const key = JSON.stringify(flows);
  const plan = planFlow(flows);
  const { steps, bands, stops, columns } = plan;
  const write = (value: number) => withUnit(value, numbers.value(value), unit, labels);

  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const line = lineHeightOf(size);
      const last = columns.length - 1;
      /* Every step has room for its name, so a chart with many of them is taller. */
      const height = Math.max(size.height, Math.max(0, ...columns.map((list) => list.length)) * line * 2.25);
      const { scale, tops } = placeStops(plan, height, line);
      const gapBetween = last > 0 ? (size.width - size.stepSize) / last : size.width;
      const startOf = (step: number) => steps[step].column * gapBetween;
      const tallOf = (step: number) => amountOf(steps[step]) * scale;

      /* Every place a band goes through: where it leaves, the columns it passes, and where it arrives. */
      const trails = bands.map((): Point[] => []);
      const follow = (list: number[], step: number, x: number) => {
        let top = tops[step];
        for (const band of list) {
          trails[band].push({ x, y: top });
          top += bands[band].value * scale;
        }
      };
      steps.forEach(({ bandsOut }, step) => follow(bandsOut, step, startOf(step) + size.stepSize));
      stops.forEach(({ band, column: at }, stop) => {
        if (band === undefined) return;
        const x = at * gapBetween;
        trails[band].push({ x, y: tops[stop] }, { x: x + size.stepSize, y: tops[stop] });
      });
      steps.forEach(({ bandsIn }, step) => follow(bandsIn, step, startOf(step)));
      trails.forEach((trail) => trail.sort((a, b) => a.x - b.x));

      const bandPath = (band: number) => {
        const trail = trails[band].map((point) => ({ x: round(flip(point.x)), y: point.y }));
        const thick = Math.max(1, bands[band].value * scale);
        const edge = (points: Point[], down: number) =>
          points
            .map(({ x, y: top }, i) => {
              const at = `${x} ${round(top + down)}`;
              if (!i) return at;
              const middle = round((points[i - 1].x + x) / 2);
              return `C${middle} ${round(points[i - 1].y + down)} ${middle} ${round(top + down)} ${at}`;
            })
            .join('');
        return `M${edge(trail, 0)}L${edge([...trail].reverse(), thick)}Z`;
      };
      const stepShape = (step: number) => ({
        x: round(size.isRtl ? flip(startOf(step) + size.stepSize) : startOf(step)),
        y: round(tops[step]),
        width: size.stepSize,
        height: round(Math.max(1, tallOf(step))),
        rx: Math.min(size.gap, tallOf(step) / 2),
      });
      const middleOf = (step: number) => tops[step] + tallOf(step) / 2;

      /* Names stand after their step, and before it at the end. There, two can want the same place. */
      const plates: { text: PlateText; x: number; y: number }[] = [];
      const placeName = (step: number, room: number, at: 'middle' | 'top' | 'bottom') => {
        const tall = tallOf(step);
        const height = Math.max(tall, line * 1.4) + line * 0.4;
        const text = fitPlate(steps[step].name, numbers.value(amountOf(steps[step])) ?? '', { width: room - size.gap * 4, height }, size);
        if (!text) return false;
        const isLast = steps[step].column === last && last > 0;
        const x = isLast ? startOf(step) - size.gap * 2 - text.width : startOf(step) + size.stepSize + size.gap * 2;
        const y = at === 'middle' ? middleOf(step) - text.height / 2 : at === 'top' ? tops[step] : tops[step] + tall - text.height;
        const isFree = plates.every(
          (other) =>
            x + text.width + size.gap <= other.x || other.x + other.text.width + size.gap <= x || y + text.height <= other.y || other.y + other.text.height <= y
        );
        if (isFree) plates.push({ text, x, y });
        return isFree;
      };
      const roomForName = (gapBetween - size.stepSize) * 0.95;
      steps.forEach((_, step) => {
        /* Moves up or down along the step first. Then it gets shorter. */
        for (const share of [1, 0.7, 0.5])
          for (const at of ['middle', 'bottom', 'top'] as const) if (placeName(step, roomForName * share, at)) return;
      });
      const names = (
        <g>
          {plates.map((plate, i) => (
            <Plate key={i} {...plate} size={size} flip={flip} />
          ))}
        </g>
      );
      const bandOf = ({ point, group }: Place) => steps[group].bandsOut[point - 1];

      return {
        height,
        at: (place) => {
          if (!place.point) return { x: flip(startOf(place.group) + size.stepSize / 2), y: middleOf(place.group), reach: size.stepSize / 2 };
          const band = bandOf(place);
          const [start, end] = trails[band];
          return { x: flip((start.x + end.x) / 2), y: (start.y + end.y + bands[band].value * scale) / 2 };
        },
        find: (px, py) => {
          const along = flip(px);
          /* A finger or a shaky hand doesn't have to hit a thin shape itself. */
          const slack = size.fontSize / 2;
          const step = steps.findIndex(
            (_, i) =>
              along >= startOf(i) - slack && along <= startOf(i) + size.stepSize + slack && py >= tops[i] - slack && py <= tops[i] + tallOf(i) + slack
          );
          if (step >= 0) return { point: 0, group: step };
          let best: Place | null = null;
          let nearest = slack;
          steps.forEach(({ bandsOut }, group) =>
            bandsOut.forEach((band, i) => {
              const next = trails[band].findIndex((point) => point.x >= along);
              if (next < 1) return;
              const [start, end] = [trails[band][next - 1], trails[band][next]];
              const half = (bands[band].value * scale) / 2;
              const middle = start.y + (end.y - start.y) * curveAt((along - start.x) / (end.x - start.x || 1)) + half;
              /* Where bands cross, the one whose middle is closest. */
              const far = Math.abs(py - middle) - half;
              const distance = far < 0 ? far / half : far;
              if (distance < nearest) [nearest, best] = [distance, { point: i + 1, group }];
            })
          );
          return best;
        },
        highlight: (place) => {
          const { bandsIn, bandsOut } = steps[place.group];
          return (
            <>
              {(place.point ? [bandOf(place)] : [...bandsIn, ...bandsOut]).map((band) => (
                <path key={band} d={bandPath(band)} className="superui-chart__flow superui-chart__flow--active" />
              ))}
              {!place.point && <rect {...stepShape(place.group)} className="superui-chart__step superui-chart__step--active" />}
              {names}
            </>
          );
        },
        marks: (
          <>
            {bands.map((_, band) => (
              <path key={band} d={bandPath(band)} className="superui-chart__flow" />
            ))}
            {steps.map((_, step) => (
              <rect key={step} {...stepShape(step)} className="superui-chart__step" />
            ))}
            {names}
          </>
        ),
      };
    },
    [key, numbers, unit]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="sankey"
      labels={labels}
      isEmpty={!bands.length}
      slots={[]}
      note={plan.goingBack ? labels.flowBack(plan.goingBack) : undefined}
      table={{
        columns: [fromName, toName, column.name ?? column.key],
        words: [1],
        rows: rows.map((row) => [row.from, row.to, numbers.value(row.value) ?? labels.noData]),
      }}
      plot={{
        draw,
        /* The step itself, then every band that leaves it. */
        points: steps.map((step) => step.bandsOut.length + 1),
        toGroup: () => 0,
        describe: ({ point, group }) => {
          const step = steps[group];
          if (point) {
            const { to: end, value } = bands[step.bandsOut[point - 1]];
            const title = labels.flow(step.name, steps[end].name);
            const facts = [write(value), labels.flowShare(numbers.share(value / amountOf(step)), step.name)];
            return { title, rows: facts.map((fact) => ({ name: '', value: fact })), spoken: [title, ...facts].join(', ') };
          }
          const isEven = !step.into || !step.out || Math.abs(step.into - step.out) < amountOf(step) * 1e-9;
          const facts: DetailRow[] = isEven
            ? [{ name: '', value: write(amountOf(step)) }]
            : [
                { name: labels.flowIn, value: write(step.into) },
                { name: labels.flowOut, value: write(step.out) },
              ];
          return { title: step.name, rows: facts, spoken: [step.name, ...facts.map((fact) => `${fact.name} ${fact.value}`.trim())].join(', ') };
        },
        keyKind: 'fill',
        patternId,
        hint: labels.flowHint,
      }}
    />
  );
});
