import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type RefObject } from 'react';

/* Drags a Sheet by its handle or header. See decisions/0040-set-sheet-heights-without-a-drag.md. */

/** A shorter movement is a press, not a drag. In pixels. */
const DRAG_AFTER = 4;
/** How far ahead a flick counts, in milliseconds. A quick flick then needs only a short way. */
const FLICK = 200;

interface DragOptions<Height extends string> {
  isOpen: boolean;
  sheetRef: RefObject<HTMLElement | null>;
  /** The heights the sheet can have, from low to high. Empty for one as high as its content. */
  heights: readonly Height[];
  closeOnSwipe: boolean;
  onHeight: (height: Height) => void;
  onClose: () => void;
}

interface Drag {
  startY: number;
  startHeight: number;
  /** The heights to stop at, in pixels. */
  stops: number[];
  isMoving: boolean;
  /** The last two places, for the speed. */
  last: { y: number; time: number };
  speed: number;
  height: number;
}

/** Reads a size such as `55vh` in pixels. Only the sizes a height token can have. */
function toPixels(size: string): number {
  const amount = parseFloat(size) || 0;
  if (size.endsWith('rem')) {
    return amount * parseFloat(getComputedStyle(document.documentElement).fontSize);
  }
  return size.endsWith('px') ? amount : (amount * window.innerHeight) / 100;
}

export function useSheetDrag<Height extends string>({
  isOpen,
  sheetRef,
  heights,
  closeOnSwipe,
  onHeight,
  onClose,
}: DragOptions<Height>) {
  const dragRef = useRef<Drag | null>(null);
  const wasDraggedRef = useRef(false);
  /* Null when nobody drags. The stylesheet then sets the height. */
  const [style, setStyle] = useState<CSSProperties | null>(null);
  /* The sheet can close in the middle of a drag, and then never hears that it ended. */
  if (!isOpen && style) setStyle(null);
  useEffect(() => {
    if (isOpen) return;
    dragRef.current = null;
    wasDraggedRef.current = false;
  }, [isOpen]);
  const isDraggable = heights.length > 1 || closeOnSwipe;

  const start = (event: PointerEvent<HTMLElement>) => {
    wasDraggedRef.current = false;
    const sheet = sheetRef.current;
    if (!sheet || event.button !== 0 || !event.isPrimary) return;
    /* Buttons and fields in the header keep their own work. The handle is a button too. */
    const target = event.target as Element;
    const handle = target.closest('.superui-sheet__handle');
    if (!handle && target.closest('button, a, input, select, textarea')) return;
    /* On a wide screen the sheet can be a panel, without a handle to see. */
    if (!sheet.querySelector('.superui-sheet__handle')?.getClientRects().length) return;

    /* A quick mouse leaves the narrow handle at once. On the handle itself, so its click works. */
    (handle ?? event.currentTarget).setPointerCapture?.(event.pointerId);

    const styles = getComputedStyle(sheet);
    const startHeight = sheet.offsetHeight;
    dragRef.current = {
      startY: event.clientY,
      startHeight,
      stops: heights.length
        ? heights.map((height) => toPixels(styles.getPropertyValue(`--sheet-height-${height}`).trim()))
        : [startHeight],
      isMoving: false,
      last: { y: event.clientY, time: event.timeStamp },
      speed: 0,
      height: startHeight,
    };
  };

  const move = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const distance = event.clientY - drag.startY;
    if (!drag.isMoving) {
      if (Math.abs(distance) < DRAG_AFTER) return;
      drag.isMoving = true;
      wasDraggedRef.current = true;
    }
    const time = Math.max(1, event.timeStamp - drag.last.time);
    drag.speed = (event.clientY - drag.last.y) / time;
    drag.last = { y: event.clientY, time: event.timeStamp };

    const lowest = drag.stops[0];
    const highest = drag.stops[drag.stops.length - 1];
    const height = Math.min(highest, Math.max(closeOnSwipe ? 0 : lowest, drag.startHeight - distance));
    drag.height = height;
    /* Under its lowest height the sheet keeps its shape, and moves off the screen. */
    setStyle({
      ...(heights.length > 0 && { blockSize: `${Math.max(lowest, height)}px` }),
      ...(height < lowest && { transform: `translateY(${lowest - height}px)` }),
    });
  };

  const end = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setStyle(null);
    if (!drag?.isMoving || event.type === 'pointercancel') return;

    /* A finger that rested before it let go didn't flick. */
    const speed = event.timeStamp - drag.last.time > 100 ? 0 : drag.speed;
    const aim = drag.height - speed * FLICK;
    const stops = closeOnSwipe ? [0, ...drag.stops] : drag.stops;
    const stop = stops.reduce((best, item) => (Math.abs(item - aim) < Math.abs(best - aim) ? item : best));
    if (closeOnSwipe && stop === 0) onClose();
    else if (heights.length) onHeight(heights[drag.stops.indexOf(stop)]);
  };

  return {
    isDraggable,
    /** True after a drag, until the next press. The click that ends a drag is not a press. */
    wasDraggedRef,
    dragStyle: style,
    dragHandlers: isDraggable
      ? { onPointerDown: start, onPointerMove: move, onPointerUp: end, onPointerCancel: end }
      : undefined,
  };
}
