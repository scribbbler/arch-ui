import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { findPart } from './findPart';
import { partOutlines, placeLabels, type Placed, type Pointer, type Rect } from './placeLabels';
import { NEED_WORDS } from './NumberKey';
import type { AnatomyDrawing, AnatomyPart, Area, Need, Side } from './types';

/* The server has no layout to measure, and warns about it. */
const useBrowserLayoutEffect = typeof window === 'undefined' ? () => undefined : useLayoutEffect;

const MARKER_SIZE = 20;

const ANCHORS: Record<Side, 'middle' | 'end' | 'start'> = {
  top: 'middle',
  bottom: 'middle',
  start: 'end',
  end: 'start',
};

interface Layout {
  /** The outline of each part, or the edge of a size. */
  outlines: string[];
  /** The space that a size is of. */
  areas: string[];
  labels: Placed[];
  /** The dark surface, where the lines are light. */
  dark?: Rect & { radius: number };
  /** The top of the component, for the words above the names. */
  top: number;
  /** The height of one line of a label. */
  lineHeight: number;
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

const getZoom = (element: Element) => (element as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1;

/** How wide the words in a field are. They are no element, so nothing else knows. */
function measureWords(field: HTMLInputElement, font: string): number {
  const context = document.createElement('canvas').getContext('2d');
  if (!context) return 0;
  context.font = font;
  return context.measureText(field.value || field.placeholder).width;
}

/** A line of text takes the whole width, but people only see its words. */
function fitText(element: Element, outline: AnatomyPart['outline']): Rect {
  const box: Rect = element.getBoundingClientRect();
  if (outline === 'box') return box;
  const style = getComputedStyle(element);
  const read = (name: string) => (parseFloat(style.getPropertyValue(name)) || 0) * getZoom(element);
  if (outline !== 'words') {
    const isText = Array.from(element.childNodes).every((node) => node.nodeType === Node.TEXT_NODE);
    if (!isText || !element.textContent?.trim()) return box;
    if (style.backgroundColor !== 'rgba(0, 0, 0, 0)' || read('border-left-width')) return box;
  }
  if (element instanceof HTMLInputElement) {
    const left = box.left + read('border-left-width') + read('padding-left');
    const right = box.right - read('border-right-width') - read('padding-right');
    const free = Math.max(0, right - left - measureWords(element, style.font) * getZoom(element));
    const before = { center: free / 2, end: free, right: free }[style.textAlign] ?? 0;
    const middle = (box.top + box.bottom) / 2;
    const half = read('line-height') / 2 || (box.bottom - box.top) / 2;
    return meet(box, {
      left: left + before,
      right: right - free + before,
      top: middle - half,
      bottom: middle + half,
    });
  }
  const range = document.createRange();
  range.selectNodeContents(element);
  /* Beside an icon, only the words count. */
  const texts = Array.from(element.childNodes).filter((node) => node instanceof Text && node.data.trim());
  if (texts.length) {
    range.setStartBefore(texts[0]);
    range.setEndAfter(texts[texts.length - 1]);
  }
  const words = range.getBoundingClientRect();
  /* The words are lower than their line. */
  const [line] = Array.from(range.getClientRects());
  const lead = Math.max(0, (read('line-height') - line.height) / 2);
  return meet(box, { left: words.left, right: words.right, top: words.top - lead, bottom: words.bottom + lead });
}

/** Leaves out what an element around it cuts off, such as the empty end of a bar. */
function clip(element: Element, stage: Element, outline: AnatomyPart['outline']): Rect {
  let clipped = fitText(element, outline);
  for (let at = element.parentElement; at && at !== stage; at = at.parentElement) {
    if (getComputedStyle(at).overflowX === 'visible') continue;
    clipped = meet(clipped, at.getBoundingClientRect());
  }
  return clipped;
}

/** On whole pixels, so a thin line is sharp. */
const sharpen = ({ left, top, right, bottom }: Rect): Rect => ({
  left: Math.round(left) + 0.5,
  top: Math.round(top) + 0.5,
  right: Math.round(right) - 0.5,
  bottom: Math.round(bottom) - 0.5,
});

const drawBox = ({ left, top, right, bottom }: Rect) => `M${left} ${top}H${right}V${bottom}H${left}Z`;

/** A part of the drawing: one of the component, or one of its sizes. */
export type DrawnPart = Omit<AnatomyPart, 'use' | 'need'> & {
  need?: Need;
  /** Marks a space or a size of the part, instead of its outline. */
  area?: Area;
  /** A size, under the name. */
  detail?: string;
  /** Two lines under each other in the place of the name, each with its own number. */
  lines?: string[];
};
type MarkedPart = DrawnPart & { side: Side };

const isMarked = (part: DrawnPart): part is MarkedPart => Boolean(part.side);
/** Empty space has a tint and only its number beside it. */
const isSpace = ({ area }: DrawnPart) =>
  area !== undefined && !['height', 'width', 'corner', 'whole', 'text'].includes(area);
/** The lines of its label: the name with a word or a size under it, or only the number of a space. */
const getWords = (part: DrawnPart): string[] => {
  if (part.lines) return part.lines;
  if (part.need) return [part.name, NEED_WORDS[part.need]];
  if (isSpace(part)) return [part.detail ?? part.name];
  return part.detail ? [part.name, part.detail] : [part.name];
};
const getPointer = (part: DrawnPart): Pointer => {
  if (part.isGroup || part.area === 'height' || part.area === 'width') return part.lines ? 'measure' : 'bar';
  return isSpace(part) && !part.lines ? 'none' : 'line';
};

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
    return { left, top, right: left + 2 * radius, bottom: top + 2 * radius };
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

/** The same for a picture of one size: only the padding, without the border, and a few more places. */
function getExactArea(element: Element, area: Area): Rect {
  const box = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const zoom = getZoom(element);
  const read = (name: string) => (parseFloat(style.getPropertyValue(name)) || 0) * zoom;
  const { left, top, right, bottom } = {
    left: box.left + read('border-left-width'),
    top: box.top + read('border-top-width'),
    right: box.right - read('border-right-width'),
    bottom: box.bottom - read('border-bottom-width'),
  };
  if (area === 'start') return { left, top: box.top, right: left + read('padding-left'), bottom: box.bottom };
  if (area === 'end') return { left: right - read('padding-right'), top: box.top, right, bottom: box.bottom };
  if (area === 'text') {
    const middle = (top + bottom) / 2;
    const half = read('line-height') / 2;
    return {
      left: left + read('padding-left'),
      top: middle - half,
      right: right - read('padding-right'),
      bottom: middle + half,
    };
  }
  if (area === 'after') {
    const around = (element.parentElement ?? element).getBoundingClientRect();
    return { left: box.right, top: around.top, right: around.right, bottom: around.bottom };
  }
  if (area === 'rest') {
    const next = (element.nextElementSibling ?? element).getBoundingClientRect();
    const width = read('padding-right') - (box.right - next.left);
    return { left: next.left - width, top: box.top, right: next.left, bottom: box.bottom };
  }
  if (area === 'corner') {
    const radius = Math.min(read('border-top-right-radius'), box.height / 2);
    return { left: box.right - radius, top: box.top, right: box.right, bottom: box.top + radius };
  }
  return getArea(element, area);
}

/** From the corner to the bracket around it, and how long the two ends of the bracket are. */
const BRACKET_ROOM = 5;
const BRACKET_END = 3;
/** The middle of a quarter of a circle, as a part of its radius. */
const HALF_WAY = Math.SQRT1_2;

/** A line along the round part of the corner, and no longer, a little outside of it. */
function drawBracket({ left, top, right }: Rect): string {
  const radius = right - left + BRACKET_ROOM;
  return (
    `M${left} ${top - BRACKET_ROOM + BRACKET_END}v${-BRACKET_END}` +
    `a${radius} ${radius} 0 0 1 ${radius} ${radius}h${-BRACKET_END}`
  );
}

/** The point of that line that is nearest to the name. */
function getBracketMiddle({ left, right, bottom }: Rect): Rect {
  const away = (right - left + BRACKET_ROOM) * HALF_WAY;
  return { left: left + away, right: left + away, top: bottom - away - 1, bottom: bottom - away + 1 };
}

/** The circle that the corner is a piece of. */
function drawCorner({ left, top, right }: Rect): string {
  const size = right - left;
  return `M${left} ${top + size / 2}a${size / 2} ${size / 2} 0 1 0 ${size} 0a${size / 2} ${size / 2} 0 1 0 ${-size} 0Z`;
}

function measure(box: HTMLElement, parts: MarkedPart[], isAtEdge: boolean, darkPart?: string): Layout | undefined {
  const stage = box.querySelector('.docs-anatomy__stage');
  const origin = box.getBoundingClientRect();
  if (!stage || !origin.width) return undefined;
  const style = getComputedStyle(box);
  const look = (name: string) => parseFloat(style.getPropertyValue(`--docs-anatomy-${name}`)) || 0;
  const hasNumbers = box.classList.contains(NUMBERS);
  const names = Array.from(box.querySelectorAll<SVGGElement>('.docs-anatomy__label'));
  const lineHeight = Math.round(parseFloat(getComputedStyle(names[0]).fontSize) * 1.35);
  const room = look('room');

  const toRect = ({ left, top, right, bottom }: Rect): Rect => ({
    left: left - origin.left,
    top: top - origin.top,
    right: right - origin.left,
    bottom: bottom - origin.top,
  });
  const found = parts.map((part) => {
    const elements = findPart(stage, part);
    if (!elements.length) return undefined;
    if (part.lines && part.area) {
      const area = toRect(getExactArea(elements[0], part.area));
      return part.area === 'whole' || part.area === 'text' ? sharpen(area) : area;
    }
    if (part.area) return toRect(getArea(elements[0], part.area));
    const box = toRect(join(elements.map((element) => clip(element, stage, part.outline))));
    if (part.isGroup || part.isJoined || isAtEdge) return box;
    return sharpen(grow(box, room));
  });
  const hasOutline = (part: MarkedPart) => !isAtEdge && !part.isJoined && !part.area && getPointer(part) === 'line';
  const parted = partOutlines(
    found.map((rect, index) => (hasOutline(parts[index]) ? rect : undefined)),
    look('outline-gap'),
  );
  const rects = found.map((rect, index) => parted[index] ?? rect);
  /* A part can stick out of the component, such as a list that is open. */
  const component = join([
    ...Array.from(stage.children, (child) => toRect(child.getBoundingClientRect())),
    ...rects.filter((rect): rect is Rect => Boolean(rect)),
  ]);

  const outlines = rects.map((rect, index) => {
    const part = parts[index];
    if (!rect || isAtEdge || part.isJoined || getPointer(part) !== 'line' || isSpace(part)) return '';
    if (part.area === 'corner' && part.lines) return drawBracket(rect);
    return part.area === 'corner' ? drawCorner(rect) : drawBox(rect);
  });
  const areas = rects.map((rect, index) => {
    if (!rect || !parts[index].area) return '';
    if (isSpace(parts[index])) return drawBox(rect);
    return parts[index].area === 'corner' && !parts[index].lines ? drawCorner(rect) : '';
  });

  const items = parts.map((part, index) => {
    const side = (isNarrow(box) && part.narrowSide) || part.side;
    const outline = rects[index] ?? component;
    const rect = part.lines && part.area === 'corner' ? getBracketMiddle(outline) : outline;
    const isAcross = side === 'top' || side === 'bottom';
    /* Into the middle of a part that has no outline, and from the edge when the parts have no outlines. */
    const middle = isAcross ? (rect.top + rect.bottom) / 2 : (rect.left + rect.right) / 2;
    const into = isAcross ? { top: middle, bottom: middle } : { left: middle, right: middle };
    const across = isAcross
      ? { top: component.top, bottom: component.bottom }
      : { left: component.left, right: component.right };
    return {
      side,
      pointer: getPointer(part),
      isSliding: isSpace(part),
      rect: { ...rect, ...(part.isJoined ? into : {}), ...(isAtEdge ? across : {}) },
      width: hasNumbers ? MARKER_SIZE : names[index].getBBox().width,
      height: hasNumbers ? MARKER_SIZE : getWords(part).length * lineHeight,
    };
  });
  const labels = placeLabels(items, component, {
    reach: look('reach'),
    air: hasNumbers ? 0 : look('air'),
    rowGap: hasNumbers ? 4 : look('name-gap'),
    columnGap: hasNumbers ? 4 : 6,
  });
  const surface = darkPart && stage.querySelector(darkPart);
  const dark = surface
    ? {
        ...toRect(surface.getBoundingClientRect()),
        radius: parseFloat(getComputedStyle(surface).borderTopLeftRadius) * getZoom(surface),
      }
    : undefined;
  return { outlines, areas, labels, dark, top: component.top, lineHeight };
}

/** Under this width the names on a phone get their sides from `narrowSide`. The CSS has the same number. */
const NARROW = 600;
/** The room for the whole picture counts, as two drawings can share it. */
const isNarrow = (box: HTMLElement) => (box.closest('.docs-anatomy') ?? box).clientWidth < NARROW;
const NUMBERS = 'docs-anatomy__drawing--numbers';

/** On a phone every picture of a size has numbers, also a small one, so all of them look the same. */
const needsNumbers = (box: HTMLElement, parts: MarkedPart[], isWanted: boolean) =>
  isNarrow(box) && (isWanted || parts.some(({ lines }) => lines));

/** The names are inside the panel, and there is enough room left for the component. */
function hasRoom(box: HTMLElement, parts: MarkedPart[], layout: Layout, isFluid: boolean): boolean {
  const stage = box.querySelector<HTMLElement>('.docs-anatomy__stage');
  if (!stage) return true;
  const least = parseFloat(getComputedStyle(box).getPropertyValue('--docs-anatomy-least')) || 0;
  if (isFluid && stage.getBoundingClientRect().width < least) return false;
  const room = box.getBoundingClientRect();
  const isInside = Array.from(stage.children, (child) => child.getBoundingClientRect()).every(
    ({ left, right }) => left >= room.left && right <= room.right,
  );
  if (!isInside) return false;
  const names = Array.from(box.querySelectorAll<SVGGElement>('.docs-anatomy__label'));
  if (parts.some(({ lines }, index) => lines && layout.labels[index].isBent)) return false;
  return parts.every((part, index) => {
    const side = (isNarrow(box) && part.narrowSide) || part.side;
    const { x } = layout.labels[index];
    const { width } = names[index].getBBox();
    const left = { top: x - width / 2, bottom: x - width / 2, start: x - width, end: x }[side];
    return left >= 2 && left + width <= box.clientWidth - 2;
  });
}

const MARKER_OFFSETS: Record<Side, [number, number]> = { top: [0, -1], bottom: [0, 1], start: [-1, 0], end: [1, 0] };

/** Where the first line of a label begins: above, below or beside the end of its line. */
const getNameTop = (side: Side, y: number, height: number) =>
  ({ top: y - height, bottom: y, start: y - height / 2, end: y - height / 2 })[side];

/** One component with its parts outlined, and a line from each part to its name. */
export default function Drawing({
  drawing: { show, parts: allParts, width, scale, columns, darkPart, ...drawing },
  numbers,
}: {
  drawing: Omit<AnatomyDrawing, 'parts'> & { parts: DrawnPart[] };
  /** The place of each part in the list below the drawing. */
  numbers: Map<string, number>;
}): React.ReactElement {
  const picture = useBaseUrl('/img/components/landscape.svg');
  const boxRef = useRef<HTMLDivElement>(null);
  const darkId = useId().replace(/:/g, '');
  const [layout, setLayout] = useState<Layout & { isNarrow: boolean }>();
  const parts = allParts.filter(isMarked);
  const isAtEdge = Boolean(drawing.isAtEdge);
  const hasPhoneNumbers = Boolean(drawing.hasPhoneNumbers);

  useBrowserLayoutEffect(() => {
    const box = boxRef.current;
    if (!box) return undefined;
    const marked = allParts.filter(isMarked);
    const update = () => {
      /* First with names. When they don't fit, once more with numbers. */
      box.classList.remove(NUMBERS);
      let next = measure(box, marked, isAtEdge, darkPart);
      if (next && (needsNumbers(box, marked, hasPhoneNumbers) || !hasRoom(box, marked, next, Boolean(width)))) {
        box.classList.add(NUMBERS);
        next = measure(box, marked, isAtEdge, darkPart);
      }
      setLayout(next && { ...next, isNarrow: isNarrow(box) });
    };
    /* In the next frame, as numbers can change the size of what is being watched. */
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    });
    observer.observe(box);
    const stage = box.querySelector('.docs-anatomy__stage');
    if (stage) {
      const watched = [...Array.from(stage.children), ...marked.flatMap((part) => findPart(stage, part))];
      watched.forEach((element) => observer.observe(element));
    }
    void document.fonts?.ready.then(() => boxRef.current && update());
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [allParts, darkPart, isAtEdge, hasPhoneNumbers, width]);

  const classes = new Set(['docs-anatomy__drawing']);
  for (const { side, narrowSide = side } of parts) {
    classes.add(`docs-anatomy__drawing--${side}`);
    classes.add(`docs-anatomy__drawing--narrow-${narrowSide}`);
    if (side === 'top' || side === 'bottom') classes.add('docs-anatomy__drawing--across');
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
        {layout?.areas.map((area, index) => area && <path key={index} className="docs-anatomy__area" d={area} />)}
        {layout &&
          columns &&
          (['start', 'end'] as const).map((side) => {
            const first = parts.findIndex((part) => part.side === side);
            return (
              <text
                key={side}
                className="docs-anatomy__side-title"
                x={layout.labels[first]?.x}
                y={layout.top + layout.lineHeight / 2}
                textAnchor={ANCHORS[side]}
              >
                {columns[side]}
              </text>
            );
          })}
        {parts.map((part, index) => {
          const side = (layout?.isNarrow && part.narrowSide) || part.side;
          const label = layout?.labels[index] ?? { x: 0, y: 0, line: '', isBent: false };
          const lineHeight = layout?.lineHeight ?? 0;
          return (
            <DrawnLabel
              key={index}
              line={`${layout?.outlines[index] ?? ''}${label.line}`}
              isBent={label.isBent}
              side={side}
              x={label.x}
              y={label.y}
              lineHeight={lineHeight}
              words={getWords(part)}
              need={part.need}
              number={numbers.get(part.name) ?? 0}
            />
          );
        })}
        {layout?.dark && (
          <>
            <clipPath id={darkId}>
              <rect
                x={layout.dark.left}
                y={layout.dark.top}
                width={layout.dark.right - layout.dark.left}
                height={layout.dark.bottom - layout.dark.top}
                rx={layout.dark.radius}
              />
            </clipPath>
            <g clipPath={`url(#${darkId})`}>
              {parts.map(({ need }, index) => (
                <path
                  key={index}
                  className={`docs-anatomy__line docs-anatomy__line--on-dark docs-anatomy__need--${need}`}
                  d={`${layout.outlines[index]}${layout.labels[index].line}`}
                />
              ))}
            </g>
          </>
        )}
      </svg>
    </div>
  );
}

interface DrawnLabelProps {
  line: string;
  isBent: boolean;
  side: Side;
  x: number;
  y: number;
  lineHeight: number;
  /** The name, and under it a size or whether the part is required. */
  words: string[];
  need?: Need;
  number: number;
}

function DrawnLabel({ line, isBent, side, x, y, lineHeight, words, need, number }: DrawnLabelProps) {
  const [across, down] = MARKER_OFFSETS[side];
  const marker = { x: x + (across * MARKER_SIZE) / 2, y: y + (down * MARKER_SIZE) / 2 };
  const top = getNameTop(side, y, words.length * lineHeight);
  const baseline = top + lineHeight * 0.75;
  return (
    <g className={need && `docs-anatomy__need--${need}`} data-bent={isBent || undefined}>
      <path className="docs-anatomy__line" d={line} />
      <g className="docs-anatomy__label" textAnchor={ANCHORS[side]}>
        {words.map((line, index) => (
          <text
            key={index}
            className={index ? undefined : 'docs-anatomy__name'}
            x={x}
            y={baseline + index * lineHeight}
          >
            {line}
          </text>
        ))}
      </g>
      <g className="docs-anatomy__marker" textAnchor="middle">
        <circle cx={marker.x} cy={marker.y} r={MARKER_SIZE / 2} />
        <text x={marker.x} y={marker.y} dominantBaseline="central">
          {number}
        </text>
      </g>
    </g>
  );
}
