import React, { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { DragIndicatorIcon } from '@superuikit/icons/DragIndicatorIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { KeyboardArrowUpIcon } from '@superuikit/icons/KeyboardArrowUpIcon';
import { useAnnouncer } from '../announcer';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type DndListLabels } from './DndList.labels';
import { scrollNearEdge } from './scrollNearEdge';
import '../page-styles/pageStyles.css';
import './DndList.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export interface DndItem {
  /** Unique identifier for the item. */
  id: string;
  /** Content to render as the item label. */
  label: React.ReactNode;
  /** The name screen readers use for the item, when `label` isn't plain text. */
  name?: string;
}

export interface DndListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'onChange'> {
  /** Array of items to render. */
  items?: DndItem[];
  /** Callback fired when items are reordered or removed. */
  onChange?: (items: DndItem[]) => void;
  /** When true, each item shows a remove button. Defaults to false. */
  removable?: boolean;
  /**
   * Adds "Move up" and "Move down" buttons to every row, for people who can't drag. Defaults to
   * false.
   */
  hasMoveButtons?: boolean;
  /** Your own icon for the handle. */
  handleIcon?: React.ReactNode;
  /** Replaces the built-in words. */
  labels?: Partial<DndListLabels>;
  /** Additional CSS class names applied to the root wrapper element. */
  className?: string;
}

interface Drag {
  from: number;
  to: number;
  /** How far the row is from its own place, in pixels. */
  shift: number;
  height: number;
}

/** How far a mouse moves before a press becomes a drag, so a click stays a click. */
const DRAG_START = 4;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * DndList
 *
 * A list people can put in their own order: by dragging with a mouse, a finger or a pen, with the
 * arrow keys on the handle, or with buttons. Every move is announced.
 *
 * @example
 * <DndList
 *   aria-label="Task priority"
 *   items={tasks}
 *   onChange={setTasks}
 *   removable
 * />
 */
const DndList = forwardRef<HTMLUListElement, DndListProps>(function DndList(
  {
    items = [],
    onChange,
    removable = false,
    hasMoveButtons = false,
    handleIcon,
    labels,
    className,
    ...rest
  },
  ref
) {
  const words = useWords('dndList', DEFAULT_LABELS, labels);
  const announce = useAnnouncer();
  const helpId = useId();
  const rootRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLUListElement, []);

  const [drag, setDrag] = useState<Drag | null>(null);
  /* The row picked up with a keyboard, and the place to go back to. */
  const [picked, setPicked] = useState<{ id: string; place: number } | null>(null);

  const nameOf = (item: DndItem) => item.name ?? (typeof item.label === 'string' ? item.label : words.item);

  /* A drag outlives many renders. These always hold the last one. */
  const latest = useRef({ items, onChange, announce, words, nameOf });
  useIsomorphicLayoutEffect(() => {
    latest.current = { items, onChange, announce, words, nameOf };
  });

  /* ── Focus ────────────────────────────────────────────────────────────────── */

  /* Browsers drop focus when a focused row changes place, or when its button goes away. */
  const focusNextRef = useRef<{ selector: string; id?: string; index?: number; goneId?: string } | null>(null);
  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    const wanted = focusNextRef.current;
    if (!root || !wanted) return;
    if (wanted.goneId !== undefined && items.some((item) => item.id === wanted.goneId)) return;
    focusNextRef.current = null;
    /* Someone may have moved on already. */
    const active = document.activeElement;
    if (active && active !== document.body && !root.contains(active)) return;
    const index = wanted.id === undefined
      ? Math.min(wanted.index ?? 0, items.length - 1)
      : items.findIndex((item) => item.id === wanted.id);
    const target = root.children[index]?.querySelector<HTMLElement>(wanted.selector);
    if (target) {
      if (document.activeElement !== target) target.focus();
    } else if (items.length === 0) {
      root.tabIndex = -1;
      root.focus();
    }
  }, [items]);

  /* ── Moves by key and by button ───────────────────────────────────────────── */

  const moveBy = (index: number, step: 1 | -1, selector: string) => {
    const to = index + step;
    if (to < 0 || to >= items.length) return;
    focusNextRef.current = { selector, id: items[index].id };
    onChange?.(move(items, index, to));
    announce(words.moved(nameOf(items[index]), to + 1, items.length));
  };

  const handleRemove = (index: number) => {
    focusNextRef.current = { selector: '.superui-dnd-list__close', index, goneId: items[index].id };
    onChange?.(items.filter((_, i) => i !== index));
    announce(words.removed(nameOf(items[index])));
  };

  const drop = (index: number) => {
    setPicked(null);
    announce(words.dropped(nameOf(items[index]), index + 1, items.length));
  };

  /* Space, Enter and screen readers send a click without a mouse. */
  const handleHandleClick = (event: React.MouseEvent, index: number) => {
    if (event.detail !== 0) return;
    if (picked?.id === items[index].id) {
      drop(index);
    } else {
      setPicked({ id: items[index].id, place: index });
      announce(words.pickedUp(nameOf(items[index]), index + 1, items.length));
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      moveBy(index, event.key === 'ArrowUp' ? -1 : 1, '.superui-dnd-list__handle');
    } else if (event.key === 'Escape' && picked) {
      /* Only this, not the dialog around it. */
      event.preventDefault();
      event.stopPropagation();
      /* The app may have added or removed rows in the meantime. */
      const place = Math.min(picked.place, items.length - 1);
      focusNextRef.current = { selector: '.superui-dnd-list__handle', id: picked.id };
      setPicked(null);
      if (place !== index) onChange?.(move(items, index, place));
      announce(words.canceled(nameOf(items[index]), place + 1, items.length));
    } else if (event.key === 'Delete' && removable) {
      event.preventDefault();
      handleRemove(index);
    }
  };

  /* ── Dragging ─────────────────────────────────────────────────────────────── */

  const stopRef = useRef<(() => void) | null>(null);
  /* The app can add, remove or move rows in the middle of a drag. */
  const followRef = useRef<(() => void) | null>(null);
  useIsomorphicLayoutEffect(() => followRef.current?.(), [items]);
  useEffect(() => () => stopRef.current?.(), []);

  const handlePointerDown = useCallback((event: React.PointerEvent<HTMLLIElement>, id: string) => {
    const root = rootRef.current;
    if (!root || event.button !== 0 || !event.isPrimary || stopRef.current) return;
    const target = event.target as Element;
    const isOnHandle = Boolean(target.closest('.superui-dnd-list__handle'));
    /* A finger on the row scrolls the page. Other controls in the row keep working. */
    if (!isOnHandle && event.pointerType !== 'mouse') return;
    if (!isOnHandle && target.closest('a, button, input, select, textarea, label, [contenteditable]')) return;

    const { pointerId } = event;
    const startX = event.clientX;
    const startY = event.clientY;
    let lastY = startY;
    let current: Drag | null = null;
    let frame = 0;

    /* Places are counted from the top of the list, so scrolling doesn't change them. */
    const listTop = root.getBoundingClientRect().top;
    const find = () => latest.current.items.findIndex((item) => item.id === id);
    let from = find();
    let rows = Array.from(root.children, (row) => {
      const box = row.getBoundingClientRect();
      return { top: box.top - listTop, height: box.height };
    });
    const startTop = rows[from].top;
    const middle = ({ top, height }: { top: number; height: number }) => top + height / 2;

    const update = () => {
      const scrolled = listTop - root.getBoundingClientRect().top;
      const row = rows[from];
      const lowest = -row.top;
      const highest = rows[rows.length - 1].top + rows[rows.length - 1].height - row.top - row.height;
      const shift = Math.min(highest, Math.max(lowest, lastY - startY + scrolled + startTop - row.top));
      /* A row gives way when the edge that moves toward it passes its middle. With the middle of the
         dragged row, a tall one could never get to the first or last place. */
      const top = row.top + shift;
      const to = rows.filter((other, i) => i !== from && middle(other) < (i < from ? top : top + row.height)).length;
      current = { from, to, shift, height: row.height };
      setDrag(current);
    };

    const tick = () => {
      if (scrollNearEdge(root, lastY)) update();
      frame = requestAnimationFrame(tick);
    };

    /** Finds the row again after the list changed, or lets go when it is gone. */
    const follow = () => {
      from = find();
      if (from < 0) {
        stop();
        return;
      }
      /* Without the shifts, which are still moving. */
      const items = Array.from(root.children) as HTMLElement[];
      const { top } = rows[0];
      rows = items.map((item) => ({ top: top + item.offsetTop - items[0].offsetTop, height: item.offsetHeight }));
      if (current) update();
    };

    const stop = (isDrop?: boolean) => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onCancel);
      window.removeEventListener('keydown', onKey, true);
      stopRef.current = null;
      followRef.current = null;
      if (!current) return;
      setDrag(null);
      if (isDrop === undefined) return;
      const { items: list, onChange: change, announce: say, words: text, nameOf: name } = latest.current;
      if (isDrop) {
        /* The end of a drag is not a press on what is under it. */
        const swallow = (click: MouseEvent) => {
          click.preventDefault();
          click.stopPropagation();
        };
        window.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener('click', swallow, true));
      }
      if (isDrop && current.to !== from) {
        change?.(move(list, from, current.to));
        say(text.moved(name(list[from]), current.to + 1, list.length));
      } else if (isDrop === false) {
        say(text.canceled(name(list[from]), from + 1, list.length));
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      lastY = e.clientY;
      if (!current) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < DRAG_START) return;
        frame = requestAnimationFrame(tick);
      }
      update();
    };
    const onUp = (e: PointerEvent) => e.pointerId === pointerId && stop(true);
    const onCancel = (e: PointerEvent) => e.pointerId === pointerId && stop(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !current) return;
      e.preventDefault();
      e.stopPropagation();
      stop(false);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancel);
    window.addEventListener('keydown', onKey, true);
    stopRef.current = () => stop(false);
    followRef.current = follow;
  }, []);

  /** The dragged row follows the pointer. The rows it passes make room. */
  const shiftOf = (index: number): number => {
    if (!drag) return 0;
    if (index === drag.from) return drag.shift;
    if (index > drag.from && index <= drag.to) return -drag.height;
    if (index < drag.from && index >= drag.to) return drag.height;
    return 0;
  };

  const classes = ['superui-dnd-list', drag && 'superui-dnd-list--sorting', className]
    .filter(Boolean)
    .join(' ');

  return (
    <ul role="list" {...rest} ref={rootRef} className={classes}>
      {items.map((item, index) => {
        const name = nameOf(item);
        const isDragging = drag?.from === index;
        const isPicked = picked?.id === item.id;
        const shift = shiftOf(index);

        return (
          <li
            key={item.id}
            className={[
              'superui-dnd-list__item',
              (isDragging || isPicked) && 'superui-dnd-list__item--dragging',
              isPicked && 'superui-dnd-list__item--picked',
            ]
              .filter(Boolean)
              .join(' ')}
            role="listitem"
            /* Measured while dragging, so it can't be in the stylesheet. */
            style={shift ? ({ '--superui-dnd-list-shift': `${shift}px` } as React.CSSProperties) : undefined}
            onPointerDown={(e) => handlePointerDown(e, item.id)}
          >
            {index === 0 && (
              <span id={helpId} hidden>
                {words.help}
              </span>
            )}
            <button
              type="button"
              className="superui-dnd-list__handle"
              aria-label={words.reorder(name)}
              aria-roledescription={words.sortable}
              aria-describedby={helpId}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onClick={(e) => handleHandleClick(e, index)}
              onBlur={() => {
                /* Moving a row takes focus away for a moment. */
                if (isPicked && !focusNextRef.current) drop(index);
              }}
            >
              {handleIcon ?? <DragIndicatorIcon />}
            </button>
            <span className="superui-dnd-list__label">{item.label}</span>
            {hasMoveButtons && (
              <span className="superui-dnd-list__moves">
                <button
                  type="button"
                  className="superui-dnd-list__remove superui-dnd-list__up"
                  aria-label={words.moveUp(name)}
                  aria-disabled={index === 0 || undefined}
                  onClick={() => moveBy(index, -1, '.superui-dnd-list__up')}
                >
                  <KeyboardArrowUpIcon />
                </button>
                <button
                  type="button"
                  className="superui-dnd-list__remove superui-dnd-list__down"
                  aria-label={words.moveDown(name)}
                  aria-disabled={index === items.length - 1 || undefined}
                  onClick={() => moveBy(index, 1, '.superui-dnd-list__down')}
                >
                  <KeyboardArrowDownIcon />
                </button>
              </span>
            )}
            {removable && (
              <button
                type="button"
                className="superui-dnd-list__remove superui-dnd-list__close"
                aria-label={words.remove(name)}
                onClick={() => handleRemove(index)}
              >
                <CloseIcon />
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
});

export { DndList };
export default DndList;
