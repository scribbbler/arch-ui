import React, { useLayoutEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { findPart } from './findPart';
import { keepApart } from './keepApart';
import { placeLabels, type Placed, type Rect } from './placeLabels';
import type { AnatomyDrawing, AnatomyPart, Area, Side } from './types';

/* The server has no layout to measure, and warns about it. */
const useBrowserLayoutEffect = typeof window === 'undefined' ? () => undefined : useLayoutEffect;

const NAME_HEIGHT = 18;
/** A name, and the line below it when there is one. */
const getLabelHeight = ({ need, detail }: DrawnPart) => (need || detail ? 2 : 1) * NAME_HEIGHT;
const MARKER_SIZE = 24;

const ANCHORS: Record<Side, 'middle' | 'end' | 'start'> = {
  top: 'middle',
  bottom: 'middle',
  start: 'end',
  end: 'start',
};

interface Layout {
  /** The outline of each part, unless it has a bracket. */
  outlines: string[];
  labels: Placed[];
}

function join(rects: Rect[]): Rect {
  return {
    left: Math.min(...rects.map(({ left }) => left)),
    top: Math.min(...rects.map(({ top }) => top)),
    right: Math.max(...rects.map(({ right }) => right)),
    bottom: Math.max(...rects.map(({ bottom }) => bottom)),
  };
}

/** The part that two boxes share. */
const meet = (a: Rect, b: Rect): Rect => ({
  left: Math.max(a.left, b.left),
  top: Math.max(a.top, b.top),
  right: Math.min(a.right, b.right),
  bottom: Math.min(a.bottom, b.bottom),
});

const grow = ({ left, top, right, bottom }: Rect, by: number): Rect => ({
  left: left - by,
  top: top - by,
  right: right + by,
  bottom: bottom + by,
});

/** The space between a part and its outline, so the line never touches its edge or its words. */
const ROOM = 4;
/** What a part around other parts gets on top of that, so their outlines fit inside its own. */
const ROOM_AROUND = 3;
/** How far the line goes into a part that is joined to the next one. */
const REACH_INSIDE = 7;

const getZoom = (element: Element) => (element as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1;

/** The element has a look of its own: a fill, a border, a shadow or a picture. */
function isSeen(element: Element): boolean {
  const { backgroundColor, borderTopWidth, boxShadow } = getComputedStyle(element);
  return (
    element.matches('button, img, svg, svg *') ||
    !/^(transparent|rgba\(.*, 0\))$/.test(backgroundColor) ||
    parseFloat(borderTopWidth) > 0 ||
    boxShadow !== 'none'
  );
}

/**
 * What people see of an element: its box, or only what is in it when it has no look of its own.
 * A title fills its row, and an outline as wide as the row would say little.
 */
function getSeenRect(element: Element): Rect {
  if (isSeen(element) || element.matches('input, textarea, select')) return element.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(element);
  const { left, top, right, bottom, width } = range.getBoundingClientRect();
  if (!width) return element.getBoundingClientRect();
  const inked = { left, top, right, bottom };
  return getComputedStyle(element).overflowX === 'visible' ? inked : meet(inked, element.getBoundingClientRect());
}

/** Leaves out what an element around it cuts off, such as the empty end of a bar. */
function clip(rect: Rect, element: Element, stage: Element): Rect {
  let clipped = rect;
  for (let at = element.parentElement; at && at !== stage; at = at.parentElement) {
    if (getComputedStyle(at).overflowX === 'visible') continue;
    clipped = meet(clipped, at.getBoundingClientRect());
  }
  return clipped;
}

interface Thing {
  node: Node;
  ink: Rect;
}

/**
 * Every line of text and every box in the component, as close around it as we can tell. A line of
 * text has empty space above its letters, a fifth of their size, and much less below.
 */
function listThings(stage: Element): Thing[] {
  const things: Thing[] = [];
  const add = (node: Node, element: Element, rect: Rect) => {
    const ink = clip(rect, element, stage);
    if (ink.right - ink.left > 2 && ink.bottom - ink.top > 2) things.push({ node, ink });
  };
  for (const element of Array.from(stage.querySelectorAll('*'))) {
    if (element.matches('svg *') || getComputedStyle(element).visibility === 'hidden') continue;
    if (isSeen(element) || element.matches('input, textarea, select'))
      add(element, element, element.getBoundingClientRect());
    for (const node of Array.from(element.childNodes)) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const { left, top, right, bottom } = range.getBoundingClientRect();
      const lines = Math.max(range.getClientRects().length, 1);
      const size = parseFloat(getComputedStyle(element).fontSize) * getZoom(element);
      const air = Math.min(size / 5, (bottom - top) / lines / 4);
      add(node, element, { left, top: top + air, right, bottom: bottom - air / 6 });
    }
  }
  return things;
}

/** The four corners, in the order of `border-radius`: which sides meet there. */
const CORNERS = [
  ['TopLeft', 'left', 'top'],
  ['TopRight', 'right', 'top'],
  ['BottomRight', 'right', 'bottom'],
  ['BottomLeft', 'left', 'bottom'],
] as const;

/**
 * How round each corner of an element is. A picture at the edge of a card has square corners, but
 * the card cuts them off, so the roundest corner in the same place counts.
 */
function getRadii(element: Element, stage: Element): number[] {
  const own = element.getBoundingClientRect();
  return CORNERS.map(([corner, side, end]) => {
    let radius = 0;
    for (let at: Element | null = element; at && at !== stage; at = at.parentElement) {
      const rect = at.getBoundingClientRect();
      if (Math.abs(rect[side] - own[side]) > ROOM || Math.abs(rect[end] - own[end]) > ROOM) break;
      const value = getComputedStyle(at)[`border${corner}Radius`].split(' ')[0];
      radius = Math.max(
        radius,
        value.endsWith('%') ? (parseFloat(value) / 100) * rect.width : parseFloat(value) * getZoom(at) || 0,
      );
    }
    return Math.min(radius, own.width / 2, own.height / 2);
  });
}

function drawOutline({ left, top, right, bottom }: Rect, [a, b, c, d]: number[]): string {
  const arc = (radius: number, x: number, y: number) => `A${radius} ${radius} 0 0 1 ${x} ${y}`;
  return (
    `M${left + a} ${top}H${right - b}${arc(b, right, top + b)}V${bottom - c}${arc(c, right - c, bottom)}` +
    `H${left + d}${arc(d, left, bottom - d)}V${top + a}${arc(a, left + a, top)}Z`
  );
}

/** A part of the drawing: one of the component, or one of its sizes. */
export type DrawnPart = Omit<AnatomyPart, 'use'>;

const isBracket = ({ isGroup, area }: DrawnPart) => isGroup || area === 'height' || area === 'width';

/** Where a size is: the strip of space on one side, the space up to the next part, or a corner. */
function getArea(element: Element, area: Area): Rect {
  const { left, top, right, bottom } = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const zoom = getZoom(element);
  const inside = (side: 'Left' | 'Top' | 'Right' | 'Bottom') =>
    (parseFloat(style[`border${side}Width`]) + parseFloat(style[`padding${side}`])) * zoom;
  const isRightToLeft = style.direction === 'rtl';
  if (area === 'gap') {
    const [first, next] = Array.from(element.childNodes)
      .filter((child) =>
        child instanceof Element ? getComputedStyle(child).position !== 'absolute' : child.textContent?.trim(),
      )
      .map((child) => {
        const range = document.createRange();
        range.selectNode(child);
        return range.getBoundingClientRect();
      });
    /* Buttons can turn around when they stack. */
    if (first.top >= next.bottom) return { left: next.left, top: next.bottom, right: next.right, bottom: first.top };
    if (next.top >= first.bottom) return { left: first.left, top: first.bottom, right: first.right, bottom: next.top };
    const height = { top: first.top, bottom: first.bottom };
    return isRightToLeft
      ? { left: next.right, right: first.left, ...height }
      : { left: first.right, right: next.left, ...height };
  }
  if (area === 'corner') {
    const radius = Math.min(parseFloat(style.borderTopLeftRadius) * zoom, (bottom - top) / 2);
    return { left, top, right: left + radius, bottom: top + radius };
  }
  if (area === 'top') return { left, top, right, bottom: top + inside('Top') };
  if (area === 'bottom') return { left, top: bottom - inside('Bottom'), right, bottom };
  if (area === 'start' || area === 'end') {
    const isLeft = (area === 'start') !== isRightToLeft;
    return isLeft
      ? { left, top, right: left + inside('Left'), bottom }
      : { left: right - inside('Right'), top, right, bottom };
  }
  return { left, top, right, bottom };
}

function drawArea({ left, top, right, bottom }: Rect, area: Area): string {
  if (area === 'corner') return `M${left} ${bottom}A${right - left} ${bottom - top} 0 0 1 ${right} ${top}`;
  /* The edge lies inside the space, so it never touches what is next to it. */
  return `M${left + 1} ${top + 1}H${right - 1}V${bottom - 1}H${left + 1}Z`;
}

function measure(box: HTMLElement, parts: DrawnPart[]): Layout | undefined {
  const stage = box.querySelector('.docs-anatomy__stage');
  const origin = box.getBoundingClientRect();
  if (!stage || !origin.width) return undefined;
  const isNarrow = getComputedStyle(box).getPropertyValue('--docs-anatomy-narrow').trim() === '1';
  const toRect = ({ left, top, right, bottom }: Rect): Rect => ({
    left: left - origin.left,
    top: top - origin.top,
    right: right - origin.left,
    bottom: bottom - origin.top,
  });
  const found = parts.map((part) => findPart(stage, part));
  /* How many outlines lie inside this one, one around the other. */
  const isAround = (outer: Element[], inner: Element[]) =>
    outer.some((element) => inner.some((other) => element !== other && element.contains(other)));
  const isDrawn = ({ isGroup, isJoined }: DrawnPart) => !isGroup && !isJoined;
  const getLevel = (elements: Element[]): number =>
    Math.max(
      0,
      ...found
        .filter((other, index) => isDrawn(parts[index]) && isAround(elements, other))
        .map((other) => getLevel(other) + 1),
    );
  const room = found.map((elements) => ROOM + getLevel(elements) * ROOM_AROUND);
  const things = listThings(stage);
  const rects = found.map((elements, index) => {
    if (!elements.length) return undefined;
    const box = join(elements.map((element) => clip(getSeenRect(element), element, stage)));
    if (parts[index].isGroup) return toRect(grow(box, ROOM));
    const { area } = parts[index];
    if (area) return toRect(getArea(elements[0], area));
    if (parts[index].isJoined) {
      return toRect(grow(box, -Math.min(REACH_INSIDE, (box.right - box.left) / 2, (box.bottom - box.top) / 2)));
    }
    const outline = grow(box, room[index]);
    const own = things.filter(({ node }) => elements.some((element) => element.contains(node)));
    const others = things.filter(
      ({ node }) => !elements.some((element) => element.contains(node) || node.contains(element)),
    );
    const ink = own.length ? join(own.map((thing) => thing.ink)) : box;
    return toRect(
      keepApart(
        outline,
        ink,
        others.map((thing) => thing.ink),
      ),
    );
  });
  const outlines = rects.map((rect, index) => {
    if (!rect || !isDrawn(parts[index]) || isBracket(parts[index])) return '';
    const { area } = parts[index];
    if (area) return drawArea(rect, area);
    const elements = found[index];
    if (elements.length !== 1 || !isSeen(elements[0])) {
      return drawOutline(
        rect,
        CORNERS.map(() => ROOM),
      );
    }
    return drawOutline(
      rect,
      getRadii(elements[0], stage).map((radius) => radius && radius + room[index]),
    );
  });
  /* A part can stick out of the component, such as a list that is open. */
  const component = join([
    ...Array.from(stage.children, (child) => toRect(child.getBoundingClientRect())),
    ...rects.filter((rect): rect is Rect => Boolean(rect)),
  ]);
  const names = Array.from(box.querySelectorAll<SVGGElement>('.docs-anatomy__label'));
  const items = parts.map((part, index) => ({
    side: (isNarrow && part.narrowSide) || part.side,
    isGroup: isBracket(part),
    rect: rects[index] ?? component,
    width: isNarrow ? MARKER_SIZE : names[index].getBBox().width,
    height: isNarrow ? MARKER_SIZE : getLabelHeight(part),
  }));
  const labels = placeLabels(
    items,
    component,
    isNarrow ? { reach: 14, rowGap: 4, columnGap: 4 } : { reach: 32, rowGap: 28, columnGap: 12 },
  );
  return { outlines, labels };
}

/** Where the words of a label start: above, below or beside the end of the line. */
const getNameTop = (side: Side, y: number, height: number) =>
  ({ top: y - height, bottom: y, start: y - height / 2, end: y - height / 2 })[side];

const MARKER_OFFSETS: Record<Side, [number, number]> = { top: [0, -1], bottom: [0, 1], start: [-1, 0], end: [1, 0] };

/** One component with its parts outlined, and a line from each part to its name. */
export default function Drawing({
  drawing: { show, parts, width, scale },
  numbers,
}: {
  drawing: Omit<AnatomyDrawing, 'parts'> & { parts: DrawnPart[] };
  /** The place of each part in the list below the drawings. */
  numbers: number[];
}): React.ReactElement {
  const picture = useBaseUrl('/img/components/landscape.svg');
  const boxRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<Layout>();

  useBrowserLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const update = () => setLayout(measure(box, parts));
    const observer = new ResizeObserver(update);
    observer.observe(box);
    const stage = box.querySelector('.docs-anatomy__stage');
    if (stage) {
      const watched = [...Array.from(stage.children), ...parts.flatMap((part) => findPart(stage, part))];
      watched.forEach((element) => observer.observe(element));
    }
    void document.fonts?.ready.then(() => boxRef.current && update());
    return () => observer.disconnect();
  }, [parts]);

  const classes = new Set(['docs-anatomy__drawing']);
  for (const { side, narrowSide = side } of parts) {
    classes.add(`docs-anatomy__drawing--${side}`);
    classes.add(`docs-anatomy__drawing--narrow-${narrowSide}`);
  }
  const stageClasses = [
    'docs-anatomy__stage',
    width && `docs-anatomy__stage--${width}`,
    scale && `docs-anatomy__stage--scale-${scale}`,
  ];

  return (
    <div ref={boxRef} className={Array.from(classes).join(' ')}>
      <div className={stageClasses.filter(Boolean).join(' ')}>{show(picture)}</div>
      <svg className={`docs-anatomy__lines${layout ? '' : ' docs-anatomy__lines--waiting'}`}>
        {parts.map(
          ({ name, need, detail = need && NEED_WORDS[need], area, side, narrowSide = side, isJoined }, index) => {
            const label = layout?.labels[index] ?? { x: 0, y: 0, line: '', start: { x: 0, y: 0 } };
            const top = getNameTop(side, label.y, getLabelHeight(parts[index]));
            const [across, down] = MARKER_OFFSETS[narrowSide];
            const isSpace = area && !['height', 'width', 'corner', 'whole'].includes(area);
            const lines = `${(!isSpace && layout?.outlines[index]) || ''}${label.line}`;
            return (
              <g key={name} className={`docs-anatomy__part docs-anatomy__part--${need ?? 'plain'}`}>
                {isSpace && <path className="docs-anatomy__area" d={layout?.outlines[index]} />}
                {/* A light edge under every line, so it shows on a dark component too. */}
                <path className="docs-anatomy__edge" d={lines} />
                <path className="docs-anatomy__line" d={lines} />
                {isJoined && layout && (
                  <circle className="docs-anatomy__point" cx={label.start.x} cy={label.start.y} r="3" />
                )}
                <g className="docs-anatomy__label" textAnchor={ANCHORS[side]}>
                  <text className="docs-anatomy__name" x={label.x} y={top + NAME_HEIGHT - 4}>
                    {name}
                  </text>
                  <text className="docs-anatomy__need" x={label.x} y={top + 2 * NAME_HEIGHT - 4}>
                    {detail}
                  </text>
                </g>
                <g className="docs-anatomy__marker" textAnchor="middle">
                  <circle
                    cx={label.x + (across * MARKER_SIZE) / 4}
                    cy={label.y + (down * MARKER_SIZE) / 4}
                    r={MARKER_SIZE / 2}
                  />
                  <text
                    x={label.x + (across * MARKER_SIZE) / 4}
                    y={label.y + (down * MARKER_SIZE) / 4}
                    dominantBaseline="central"
                  >
                    {numbers[index]}
                  </text>
                </g>
              </g>
            );
          },
        )}
      </svg>
    </div>
  );
}

export const NEED_WORDS = { required: 'Required', optional: 'Optional', recommended: 'Recommended' };
