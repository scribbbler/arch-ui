import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useAnnouncer } from '../announcer';
import type { MenuLabels } from './Menu.labels';
import { isGroup, type MenuEntry, type MenuItem } from './menuItems';

/* Not part of the public API. See decisions/0047-put-links-and-search-in-menus.md. */

/** How far the pointer moves before a press is a drag, in pixels. */
const DRAG_START = 4;

interface ReorderOptions {
  items: MenuItem[];
  entries: MenuEntry[];
  labels: MenuLabels;
  onReorder?: (items: MenuItem[]) => void;
  /** The element of an item on the page. */
  find: (key: string) => HTMLElement | undefined;
  /** Focuses an item again after it moved. */
  focus: (key: string) => void;
}

/**
 * Lets people put the items of one menu in their own order: with Alt and the arrow keys, by
 * dragging, or by pressing a handle and then a place. Dividers and groups stay where they are.
 */
export function useReorder({ items, entries, labels, onReorder, find, focus }: ReorderOptions) {
  const announce = useAnnouncer();
  const movable = entries.filter(({ item }) => !item.divider && !isGroup(item));
  const isOn = onReorder !== undefined && movable.length > 1;
  const [picked, setPicked] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ key: string; to: number } | null>(null);
  const isMovable = (key: string) => isOn && movable.some((entry) => entry.key === key);
  const pickedKey = picked !== null && isMovable(picked) ? picked : null;

  /* The keys are the same after a move, but the elements can be new places in the page. */
  const movedRef = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!movedRef.current) return;
    focus(movedRef.current);
    movedRef.current = null;
  }, [items, focus]);

  const moveTo = (key: string, to: number) => {
    const from = movable.findIndex((entry) => entry.key === key);
    if (!onReorder || from === -1 || to < 0 || to >= movable.length || to === from) return;
    const order = movable.map(({ item }) => item);
    order.splice(to, 0, ...order.splice(from, 1));
    movedRef.current = key;
    const next = order[Symbol.iterator]();
    onReorder(items.map((item) => (item.divider || isGroup(item) ? item : (next.next().value as MenuItem))));
    announce(labels.moved(movable[from].item.label, to + 1, movable.length));
  };

  const stopRef = useRef<(() => void) | null>(null);
  useEffect(() => () => stopRef.current?.(), []);
  const wasDragged = useRef(false);

  const handleProps = (key: string) => ({
    title: labels.reorder,
    onPointerDown: (event: React.PointerEvent) => {
      wasDragged.current = false;
      if (event.button !== 0 || !event.isPrimary) return;
      const { pointerId, clientX, clientY } = event;
      let to: number | null = null;

      const update = (y: number) => {
        const others = movable.filter((entry) => entry.key !== key).map((entry) => find(entry.key));
        to = others.filter((row) => {
          const box = row?.getBoundingClientRect();
          return box && box.top + box.height / 2 < y;
        }).length;
        setDrag({ key, to });
        /* The rows on both sides stay in view, which scrolls a long menu. */
        others[to - 1]?.scrollIntoView?.({ block: 'nearest' });
        others[to]?.scrollIntoView?.({ block: 'nearest' });
      };
      const stop = (isDrop: boolean) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onCancel);
        window.removeEventListener('keydown', onKey, true);
        stopRef.current = null;
        setDrag(null);
        if (isDrop && to !== null) moveTo(key, to);
      };
      const onMove = (move: PointerEvent) => {
        if (move.pointerId !== pointerId) return;
        if (to === null && Math.hypot(move.clientX - clientX, move.clientY - clientY) < DRAG_START) return;
        wasDragged.current = true;
        setPicked(null);
        update(move.clientY);
      };
      const onUp = (up: PointerEvent) => up.pointerId === pointerId && stop(true);
      const onCancel = (cancel: PointerEvent) => cancel.pointerId === pointerId && stop(false);
      const onKey = (down: KeyboardEvent) => {
        if (down.key !== 'Escape' || to === null) return;
        /* Only the drag, not the menu. */
        down.preventDefault();
        down.stopPropagation();
        stop(false);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onCancel);
      window.addEventListener('keydown', onKey, true);
      stopRef.current = () => stop(false);
      /* The click after a drag then belongs to the handle, and not to the item under it. */
      event.currentTarget.setPointerCapture?.(pointerId);
    },
    onClick: (event: React.MouseEvent) => {
      /* The handle is in the item, but it doesn't choose it. */
      event.preventDefault();
      event.stopPropagation();
      if (wasDragged.current) return;
      if (pickedKey !== null && pickedKey !== key) {
        place(key);
        return;
      }
      const isPicking = pickedKey === null;
      setPicked(isPicking ? key : null);
      const label = movable.find((entry) => entry.key === key)?.item.label;
      if (isPicking && label) announce(labels.pickedUp(label));
    },
  });

  /** Puts the item that was picked up in the place of this one. */
  const place = (key: string) => {
    if (pickedKey === null) return false;
    setPicked(null);
    if (key !== pickedKey) moveTo(pickedKey, movable.findIndex((entry) => entry.key === key));
    return true;
  };

  /** Alt and an arrow moves the item. Escape puts a picked up item down. */
  const handleKeyDown = (event: React.KeyboardEvent, key: string) => {
    if (event.key === 'Escape' && pickedKey !== null) {
      event.preventDefault();
      event.stopPropagation();
      setPicked(null);
      return true;
    }
    const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (!event.altKey || !step || !isMovable(key)) return false;
    event.preventDefault();
    moveTo(key, movable.findIndex((entry) => entry.key === key) + step);
    return true;
  };

  /** The side of an item where a dragged one lands. */
  const getEdge = (key: string) => {
    if (!drag || drag.key === key) return undefined;
    const others = movable.filter((entry) => entry.key !== drag.key);
    const index = others.findIndex((entry) => entry.key === key);
    if (index === -1) return undefined;
    if (index === drag.to) return 'before';
    return index === others.length - 1 && drag.to === others.length ? 'after' : undefined;
  };

  return { isMovable, handleProps, place, handleKeyDown, getEdge, isHeld: (key: string) => pickedKey === key || drag?.key === key, isPicked: (key: string) => pickedKey === key };
}
