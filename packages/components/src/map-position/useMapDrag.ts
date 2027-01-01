import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { MapPosition } from './mapPosition';

/* Moves a marker with a pointer or the arrow keys. Not part of the public API. */

/** Pixels per press of an arrow key, and with Shift. */
const STEP = 8;
const FINE_STEP = 1;
/** A pointer that moves less than this still counts as a click. */
const CLICK_ROOM = 4;

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

interface Options {
  /** The marker itself. Its parent box is the edge it can't cross. */
  rootRef: RefObject<HTMLElement | null>;
  buttonRef: RefObject<HTMLElement | null>;
  position: MapPosition | undefined;
  isEnabled: boolean;
  onMove: (position: MapPosition) => void;
  onMoveEnd: (position: MapPosition) => void;
}

const isSame = (a: MapPosition, b: MapPosition) => a.x === b.x && a.y === b.y;

/** Returns true while a pointer drags the marker. */
export function useMapDrag(options: Options): boolean {
  const { buttonRef, isEnabled } = options;
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  const [isDragging, setIsDragging] = useState(false);

  /** Keeps the marker on the map. */
  const keepInside = useCallback(({ x, y }: MapPosition): MapPosition => {
    const box = latest.current.rootRef.current?.offsetParent;
    if (!box?.clientWidth || !box.clientHeight) return { x, y };
    return {
      x: Math.max(0, Math.min(x, box.clientWidth)),
      y: Math.max(0, Math.min(y, box.clientHeight)),
    };
  }, []);

  useEffect(() => {
    const button = buttonRef.current;
    if (!button || !isEnabled) return undefined;

    let drag: { id: number; pointer: MapPosition; from: MapPosition; now: MapPosition; hasMoved: boolean } | null = null;
    /** Where the marker was when someone started to use the arrow keys, and where it is now. */
    let keys: { from: MapPosition; now: MapPosition; isPending: boolean } | null = null;
    let skipClick = false;

    const move = (to: MapPosition) => latest.current.onMove(to);

    /* These listen on the element itself, not through React, so they can stop the map below from
       moving too. React hears events only after the map has. */
    const down = (event: PointerEvent) => {
      const from = latest.current.position;
      if (event.button !== 0 || !from || drag) return;
      event.stopPropagation();
      skipClick = false;
      drag = { id: event.pointerId, pointer: { x: event.clientX, y: event.clientY }, from, now: from, hasMoved: false };
      button.setPointerCapture?.(event.pointerId);
    };
    const drags = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const x = event.clientX - drag.pointer.x;
      const y = event.clientY - drag.pointer.y;
      if (!drag.hasMoved && Math.hypot(x, y) < CLICK_ROOM) return;
      drag.hasMoved = true;
      setIsDragging(true);
      const to = keepInside({ x: drag.from.x + x, y: drag.from.y + y });
      if (isSame(to, drag.now)) return;
      drag.now = to;
      move(to);
    };
    const finish = (isKept: boolean) => {
      if (!drag) return;
      const { from, now, hasMoved, id } = drag;
      drag = null;
      setIsDragging(false);
      if (button.hasPointerCapture?.(id)) button.releasePointerCapture(id);
      if (!hasMoved) return;
      skipClick = true;
      if (isKept) latest.current.onMoveEnd(now);
      else move(from);
    };
    const up = (event: PointerEvent) => event.pointerId === drag?.id && finish(true);
    const cancel = (event: PointerEvent) => event.pointerId === drag?.id && finish(false);

    /* A click follows the end of a drag. It isn't meant as one. */
    const click = (event: MouseEvent) => {
      if (!skipClick) return;
      skipClick = false;
      event.stopPropagation();
      event.preventDefault();
    };

    const keyDown = (event: KeyboardEvent) => {
      const position = latest.current.position;
      skipClick = false;
      if (event.key === 'Escape' && (drag?.hasMoved || keys)) {
        event.stopPropagation();
        if (drag) finish(false);
        else if (keys) {
          const { from } = keys;
          keys = null;
          move(from);
          latest.current.onMoveEnd(from);
        }
        return;
      }
      const arrow = ARROWS[event.key];
      if (!arrow || !position || drag || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      event.stopPropagation();
      const step = event.shiftKey ? FINE_STEP : STEP;
      const to = keepInside({ x: position.x + arrow[0] * step, y: position.y + arrow[1] * step });
      if (isSame(to, position)) return;
      keys = { from: keys?.from ?? position, now: to, isPending: true };
      move(to);
    };
    const settle = () => {
      if (!keys?.isPending) return;
      keys.isPending = false;
      latest.current.onMoveEnd(keys.now);
    };
    const keyUp = (event: KeyboardEvent) => {
      if (event.key in ARROWS) settle();
    };
    const blur = () => {
      settle();
      keys = null;
    };
    const stop = (event: Event) => event.stopPropagation();

    button.addEventListener('pointerdown', down);
    button.addEventListener('pointermove', drags);
    button.addEventListener('pointerup', up);
    button.addEventListener('pointercancel', cancel);
    button.addEventListener('click', click, true);
    button.addEventListener('keydown', keyDown);
    button.addEventListener('keyup', keyUp);
    button.addEventListener('blur', blur);
    /* Some maps listen to these instead of pointer events. */
    button.addEventListener('mousedown', stop);
    button.addEventListener('touchstart', stop, { passive: true });
    return () => {
      button.removeEventListener('pointerdown', down);
      button.removeEventListener('pointermove', drags);
      button.removeEventListener('pointerup', up);
      button.removeEventListener('pointercancel', cancel);
      button.removeEventListener('click', click, true);
      button.removeEventListener('keydown', keyDown);
      button.removeEventListener('keyup', keyUp);
      button.removeEventListener('blur', blur);
      button.removeEventListener('mousedown', stop);
      button.removeEventListener('touchstart', stop);
    };
  }, [buttonRef, isEnabled, keepInside]);

  return isDragging;
}
