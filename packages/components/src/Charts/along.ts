import { dropTouching, fitNames, type BottomLabel } from './Axis';
import { dateTicks } from './dates';
import type { Names } from './names';
import { linearScale } from './scales';
import type { PlotSize } from './usePlotSize';

/** Puts the points of a line along the bottom, with as many names or dates as fit. Dates sit as far apart as they are. */
export function placeAlong(names: Names, from: number, to: number, size: PlotSize): { positions: number[]; bottomLabels: BottomLabel[] } {
  const rows = names.order.length;
  const times = names.dates?.times;
  const time = times && linearScale(times[0], times[rows - 1], from, to);
  const positions = Array.from({ length: rows }, (_, row) =>
    rows === 1 ? (from + to) / 2 : time ? time(times[row]) : from + ((to - from) * row) / (rows - 1)
  );
  if (!names.dates || !times || !time || rows < 2)
    return { positions, bottomLabels: fitNames(names.short, positions, rows > 1 ? (to - from) / (rows - 1) : to - from, size, false) };

  /* A few points each have their own date. */
  const own = dropTouching(names.short, positions, size);
  if (own.length === rows) return { positions, bottomLabels: own };
  const { detail, timeZone, axis } = names.dates;
  const most = Math.floor((to - from) / (size.fontSize * 4));
  /* The most round dates that fit. One alone says too little about how long this is. */
  for (let wanted = most; wanted > 1; wanted--) {
    const ticks = dateTicks(times[0], times[rows - 1], wanted, detail, timeZone);
    const fitted = dropTouching(axis(ticks.times, ticks.unit), ticks.times.map(time), size);
    if (fitted.length > 1 && fitted.length === ticks.times.length) return { positions, bottomLabels: fitted };
  }
  return { positions, bottomLabels: own };
}
