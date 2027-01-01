import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ChartLabels } from './Charts.labels';
import { SlotKey, type KeyKind, type PatternId, type Slot } from './Slot';
import { usePlotSize, type ChartSize, type PlotSize } from './usePlotSize';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

/** Which point is chosen: the nth along the chart, in the nth group. */
export interface Place {
  point: number;
  group: number;
}

export interface Drawing {
  height: number;
  marks: React.ReactNode;
  /** Where the details of a point belong, and how far the point reaches to both sides. */
  at: (place: Place) => { x: number; y: number; reach?: number };
  /** The point nearest to the pointer. */
  find: (x: number, y: number) => Place | null;
  /** True if the picture already names every group, so it needs no legend. */
  hasNames?: boolean;
  /** Shows which point is chosen. */
  highlight?: (place: Place) => React.ReactNode;
}

export interface DetailRow {
  name: string;
  value: string;
  slot?: Slot;
  isActive?: boolean;
}

export interface Details {
  title: string;
  rows: DetailRow[];
  /** What a screen reader says, such as "June, 420 sales". */
  spoken: string;
}

export interface PlotProps {
  name: string;
  size: ChartSize;
  sizePrefix?: 'height' | 'pie-size';
  labels: ChartLabels;
  draw: (size: PlotSize) => Drawing;
  /** How many points each group has. */
  points: number[];
  /** Same place along the chart in another group. By default, the same number. */
  toGroup?: (place: Place, group: number) => number;
  describe: (place: Place) => Details;
  keyKind: KeyKind;
  patternId: PatternId;
  /** How the keys work, if they work in another way than usual. */
  hint?: string;
  /** Shown above the picture, unless the picture has the names. */
  legend?: React.ReactNode;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

/** The picture and its details box: one tab stop, with the same details for the mouse, touch and keyboard. */
export function Plot({
  name,
  size,
  sizePrefix,
  labels,
  draw,
  points,
  toGroup,
  describe,
  keyKind,
  patternId,
  hint = labels.keyboardHint,
  legend,
}: PlotProps) {
  const hintId = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const plotSize = usePlotSize(plotRef, size, sizePrefix);
  const drawing = useMemo(() => draw(plotSize), [draw, plotSize]);

  const [shown, setShown] = useState<Place | null>(null);
  const [spoken, setSpoken] = useState('');
  /* Where the keyboard continues after the details close. */
  const lastRef = useRef<Place | null>(null);

  /* The data can get shorter while the details are open. */
  const exists = (place: Place | null): place is Place =>
    place !== null && place.group < points.length && place.point < points[place.group];
  const active = exists(shown) ? shown : null;
  const details = active ? describe(active) : null;

  const open = useCallback((place: Place | null) => {
    if (place) lastRef.current = place;
    setShown((now) => (now?.point === place?.point && now?.group === place?.group ? now : place));
  }, []);

  /* ─── Details box: beside the point, inside the plot ─────────────────────── */

  useLayoutEffect(() => {
    const box = detailsRef.current;
    if (!box || !active) return;
    const { x, y, reach = 0 } = drawing.at(active);
    const space = parseFloat(getComputedStyle(box).getPropertyValue('--spacing-component-small')) || 0;
    const { offsetWidth, offsetHeight } = box;
    const sides = [x + reach + space, x - reach - space - offsetWidth];
    /* After the point first, in the direction people read. */
    if (plotSize.isRtl) sides.reverse();
    const left = sides.find((side) => side >= 0 && side + offsetWidth <= plotSize.width);
    /* Too narrow for both sides: above or below, so the point stays in view. */
    const isBeside = left !== undefined;
    const above = y - space - offsetHeight;
    const top = isBeside
      ? clamp(y - offsetHeight / 2, 0, Math.max(0, drawing.height - offsetHeight))
      : above >= -offsetHeight / 2 ? above : y + space;
    const inside = left ?? clamp(x - offsetWidth / 2, 0, Math.max(0, plotSize.width - offsetWidth));
    /* The box starts on the right in right-to-left languages. */
    const start = plotSize.isRtl ? plotSize.width - offsetWidth : 0;
    box.style.setProperty('--superui-chart-details-x', `${Math.round(inside - start)}px`);
    box.style.setProperty('--superui-chart-details-y', `${Math.round(top)}px`);
  });

  /* ─── Closing ────────────────────────────────────────────────────────────── */

  const isOpen = active !== null;
  useEffect(() => {
    if (!isOpen) return undefined;
    /* On the way down, so that a dialog around the chart does not close as well. */
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      setShown(null);
    };
    const handlePress = (event: PointerEvent) => {
      if (!plotRef.current?.contains(event.target as Node)) setShown(null);
    };
    document.addEventListener('keydown', handleKey, true);
    document.addEventListener('pointerdown', handlePress);
    return () => {
      document.removeEventListener('keydown', handleKey, true);
      document.removeEventListener('pointerdown', handlePress);
    };
  }, [isOpen]);

  /* ─── Keyboard ───────────────────────────────────────────────────────────── */

  const firstPlace = (): Place | null => {
    const group = points.findIndex((count) => count > 0);
    return group < 0 ? null : { point: 0, group };
  };

  const show = (place: Place | null) => {
    if (!place) return;
    open(place);
    setSpoken(describe(place).spoken);
  };

  function move(event: React.KeyboardEvent): Place | null {
    const now = exists(lastRef.current) ? lastRef.current : firstPlace();
    if (!now) return null;
    const last = points[now.group] - 1;
    const along = (by: number) => ({ ...now, point: clamp(now.point + by, 0, last) });
    const across = (by: number) => {
      /* With one group, up and down do the same as left and right. */
      if (points.length === 1) return along(by);
      let group = now.group + by;
      while (points[group] === 0) group += by;
      if (points[group] === undefined) return now;
      return { group, point: clamp(toGroup?.(now, group) ?? now.point, 0, points[group] - 1) };
    };
    const forward = plotSize.isRtl ? -1 : 1;
    switch (event.key) {
      case 'ArrowRight':
        return active ? along(forward) : now;
      case 'ArrowLeft':
        return active ? along(-forward) : now;
      case 'ArrowDown':
        return active ? across(1) : now;
      case 'ArrowUp':
        return active ? across(-1) : now;
      case 'Home':
        return { ...now, point: 0 };
      case 'End':
        return { ...now, point: last };
      default:
        return null;
    }
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const place = move(event);
    if (!place) return;
    event.preventDefault();
    show(place);
  }

  function handleFocus(event: React.FocusEvent<HTMLDivElement>) {
    /* A mouse press also moves focus here. The pointer shows its own details. */
    if (!event.currentTarget.matches(':focus-visible')) return;
    show(exists(lastRef.current) ? lastRef.current : firstPlace());
  }

  /* ─── Mouse, pen and touch ───────────────────────────────────────────────── */

  function handlePointer(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    /* A page can be scaled, so work out the position as a share of the box. */
    const x = ((event.clientX - box.left) / (box.width || 1)) * plotSize.width;
    const y = ((event.clientY - box.top) / (box.height || 1)) * drawing.height;
    const place = drawing.find(x, y);
    open(place);
    if (place && event.pointerType === 'touch' && event.type === 'pointerdown') setSpoken(describe(place).spoken);
  }

  function handleLeave(event: React.PointerEvent) {
    /* A finger that lifts also leaves. Its details stay until the next tap. */
    if (event.pointerType !== 'touch') setShown(null);
  }

  return (
    <div className="superui-chart__picture">
      {!drawing.hasNames && legend}
      <div
        ref={plotRef}
        className="superui-chart__plot"
        role="application"
        aria-roledescription={labels.chart}
        aria-label={name}
        aria-describedby={hintId}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={() => setShown(null)}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerLeave={handleLeave}
      >
        <svg
          className="superui-chart__svg"
          viewBox={`0 0 ${plotSize.width} ${drawing.height}`}
          width="100%"
          height={drawing.height}
          aria-hidden="true"
          focusable="false"
        >
          {drawing.marks}
          {active && drawing.highlight?.(active)}
        </svg>
        {details && (
          <div ref={detailsRef} className="superui-chart__details" aria-hidden="true">
            <div className="superui-chart__details-title">
              <bdi>{details.title}</bdi>
            </div>
            {details.rows.map((row, i) => (
              <div
                key={i}
                className={`superui-chart__details-row${row.isActive ? ' superui-chart__details-row--active' : ''}`}
              >
                {row.slot && <SlotKey slot={row.slot} kind={keyKind} id={patternId} />}
                <bdi className="superui-chart__details-name">{row.name}</bdi>
                <bdi className="superui-chart__details-value">{row.value}</bdi>
              </div>
            ))}
          </div>
        )}
        <span id={hintId} className="superui-chart__hidden">
          {hint}
        </span>
        <span className="superui-chart__hidden" aria-live="polite" aria-atomic="true">
          {spoken}
        </span>
      </div>
    </div>
  );
}
