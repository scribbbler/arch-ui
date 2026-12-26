import { forwardRef, useCallback } from 'react';
import { createFlip, type Box } from './Axis';
import { fillBox, inset } from './boxes';
import { ChartFrame, useChartWords, type ChartBaseProps } from './ChartFrame';
import { MAX_GROUPS, readCell, readText, toHeading, toNumber, toSeries, type ChartRow, type ChartSeries } from './data';
import { withUnit } from './describe';
import { useNumbers, useTimeZone } from './format';
import { readNames } from './names';
import { fitPlate, Plate } from './Plate';
import type { Drawing, Place } from './Plot';
import { round, slotClass, slotFill, usePatternId, type Slot } from './Slot';
import type { PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TreemapChartProps extends ChartBaseProps {
  /** REQUIRED. One object for each box. */
  data: readonly ChartRow[];
  /** REQUIRED. The column with the names of the boxes. */
  x: string;
  /** What to call that column in the table. Defaults to `x`, with a capital letter. */
  xName?: string;
  /** REQUIRED. The column with the numbers that set the size of each box. */
  y: string | ChartSeries;
  /** The column that puts boxes into groups, such as a type of clay. Boxes of a group sit together. */
  group?: string;
  /** What to call that column in the table. Defaults to `group`, with a capital letter. */
  groupName?: string;
}

interface Item {
  name: string;
  group: string;
  value: number;
}

interface Group {
  name: string;
  slot: Slot;
  total: number;
  items: Item[];
}

const sumOf = (items: { value: number }[]) => items.reduce((sum, item) => sum + item.value, 0);

/** Sorts boxes into groups, largest first. After eight groups, the smallest share one color, at the end. */
function toGroups(items: Item[], isGrouped: boolean, otherName: string): Group[] {
  const largestFirst = (list: Item[]) => [...list].sort((a, b) => b.value - a.value);
  if (!isGrouped) return items.length ? [{ name: '', slot: { color: 'single', index: 0 }, total: sumOf(items), items: largestFirst(items) }] : [];

  /* Not [...new Set()]: some builds compile that to code that doesn't work. */
  const names = Array.from(new Set(items.map((item) => item.group)));
  const all = names.map((name) => {
    const own = items.filter((item) => item.group === name);
    return { name, items: own, total: sumOf(own) };
  });
  const smallest = all.length > MAX_GROUPS ? [...all].sort((a, b) => b.total - a.total).slice(MAX_GROUPS - 1) : [];
  const kept = all.filter((group) => !smallest.includes(group));
  /* Colors follow the data and not the size, so a group keeps its color when the numbers change. */
  const slots = toSeries([], kept.map((group) => group.name));
  const groups = kept.map((group, i) => ({ ...group, slot: slots[i].slot })).sort((a, b) => b.total - a.total);
  if (smallest.length)
    groups.push({
      name: otherName,
      slot: { color: 'rest', index: 0 },
      total: sumOf(smallest.map(({ total }) => ({ value: total }))),
      items: smallest.flatMap((group) => group.items),
    });
  return groups.map((group) => ({ ...group, items: largestFirst(group.items) }));
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * TreemapChart
 *
 * Shows many parts of one whole as boxes. A bigger box is a bigger part.
 * With `group`, boxes that belong together share a color and a place.
 *
 * @example
 * <TreemapChart
 *   title="Clay in stock"
 *   summary="Stoneware takes up half of our shelves."
 *   data={[
 *     { clay: 'Speckled', family: 'Stoneware', kilos: 120 },
 *     { clay: 'White', family: 'Porcelain', kilos: 60 },
 *   ]}
 *   x="clay"
 *   y="kilos"
 *   group="family"
 *   unit="kg"
 * />
 */
export const TreemapChart = forwardRef<HTMLElement, TreemapChartProps>(function TreemapChart(
  { data, x, xName = toHeading(x), y, group, groupName = group && toHeading(group), format, unit, locale, labels: ownLabels, ...frame },
  ref
) {
  const labels = useChartWords(ownLabels);
  const numbers = useNumbers(format, locale);
  const zone = useTimeZone();
  const patternId = usePatternId();

  const column = typeof y === 'string' ? { key: y } : y;
  const names = readNames(data, x, numbers.locale, zone, false);
  const rows = names.order.map((row, i) => ({
    name: names.full[i],
    group: group ? readText(data[row], group) : '',
    value: toNumber(readCell(data[row], column.key)),
  }));
  /* A box needs an amount. The table still lists the rest. */
  const items = rows.flatMap(({ value, ...row }) => (value !== null && value > 0 ? [{ ...row, value }] : []));
  const groups = toGroups(items, Boolean(group), labels.other);
  const total = sumOf(items);

  const key = JSON.stringify(groups);
  const draw = useCallback(
    (size: PlotSize): Drawing => {
      const flip = createFlip(size);
      const half = size.gap / 2;
      /* Groups are further apart than the boxes in them. The picture starts outside, so its edges stay straight. */
      const between = groups.length > 1 ? size.gap : 0;
      const outside = half + between;
      const whole = { x: -outside, y: -outside, width: size.width + outside * 2, height: size.height + outside * 2 };
      const boxes: Box[][] = fillBox(groups.map((item) => item.total), whole).map((box, i) =>
        fillBox(groups[i].items.map((item) => item.value), inset(box, between)).map((item) => inset(item, half))
      );
      const onScreen = (box: Box): Box => ({ ...box, x: size.isRtl ? flip(box.x + box.width) : box.x });
      const shape = (box: Box) => {
        const { x: left, y: top, width, height } = onScreen(box);
        return { x: round(left), y: round(top), width: round(width), height: round(height), rx: Math.min(size.barRadius, width / 4, height / 4) };
      };
      const space = size.gap * 2;
      return {
        height: size.height,
        at: ({ point, group: at }) => {
          const box = onScreen(boxes[at][point]);
          return { x: box.x + box.width / 2, y: box.y + box.height / 2, reach: Math.min(box.width / 2, size.width / 8) };
        },
        find: (px, py) => {
          let best: Place | null = null;
          let nearest = Infinity;
          boxes.forEach((list, at) =>
            list.forEach((item, point) => {
              const box = onScreen(item);
              const far = Math.hypot(Math.max(box.x - px, 0, px - box.x - box.width), Math.max(box.y - py, 0, py - box.y - box.height));
              if (far < nearest) [nearest, best] = [far, { point, group: at }];
            })
          );
          return best;
        },
        highlight: ({ point, group: at }) => <rect {...shape(boxes[at][point])} className="superui-chart__chosen superui-chart__chosen--box" />,
        marks: groups.map(({ slot, items: list }, at) => (
          <g key={at}>
            {list.map((item, point) => {
              const box = boxes[at][point];
              const text = fitPlate(item.name, numbers.value(item.value) ?? '', { width: box.width - space * 2, height: box.height - space * 2 }, size);
              return (
                <g key={point}>
                  <rect {...shape(box)} className={`superui-chart__fill superui-chart__box ${slotClass(slot)}`} fill={slotFill(slot, patternId)} />
                  {text && <Plate text={text} x={box.x + space} y={box.y + space} size={size} flip={flip} />}
                </g>
              );
            })}
          </g>
        )),
      };
    },
    [key, numbers, patternId]
  );

  return (
    <ChartFrame
      {...frame}
      ref={ref}
      kind="treemap"
      labels={labels}
      isEmpty={!items.length}
      slots={groups.map((item) => item.slot)}
      legend={group ? groups.map(({ name, slot }) => ({ name, slot })) : []}
      table={{
        columns: [xName, ...(group ? [groupName ?? group] : []), column.name ?? toHeading(column.key), labels.share],
        words: group ? [1] : undefined,
        rows: rows.map((row) => [
          row.name,
          ...(group ? [row.group] : []),
          numbers.value(row.value) ?? labels.noData,
          row.value === null || row.value < 0 || !total ? labels.noData : numbers.share(row.value / total),
        ]),
      }}
      plot={{
        draw,
        points: groups.map((item) => item.items.length),
        /* The next group starts with its largest box. */
        toGroup: () => 0,
        describe: ({ point, group: at }) => {
          const { slot, items: list } = groups[at];
          const item = list[point];
          const text = `${withUnit(item.value, numbers.value(item.value), unit, labels)} (${numbers.share(item.value / total)})`;
          return {
            title: item.name,
            rows: [{ name: item.group, value: text, slot: group ? slot : undefined }],
            spoken: [item.name, item.group, text].filter(Boolean).join(', '),
          };
        },
        keyKind: 'fill',
        patternId,
      }}
    />
  );
});
