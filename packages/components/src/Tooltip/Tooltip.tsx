import React, {
  useRef,
  useState,
  useCallback,
  useId,
  useEffect,
} from 'react';
import { readTime } from '../motion/readTime';
import { isSamePlace, placeByTrigger, useFollowTrigger, type Place } from '../placement/placeByTrigger';
import { Portal } from '../Portal';
import './Tooltip.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TooltipPosition = 'top' | 'bottom' | 'start' | 'end';

export interface TooltipProps {
  /** The tooltip content. Must be non-interactive text or static elements. */
  content: React.ReactNode;
  /**
   * Preferred position of the tooltip relative to the trigger. If it has no room there, it
   * goes to another side, so that it stays in the window. Defaults to 'top'.
   */
  position?: TooltipPosition;
  /**
   * Milliseconds to wait before showing the tooltip after hover or focus.
   * Defaults to the `--motion-semantic-delay-long` token, 300.
   */
  delay?: number;
  /** When true, shows a small arrow that points at the trigger. Defaults to false. */
  showArrow?: boolean;
  /** The trigger element. Must be a single focusable React element. */
  children: React.ReactElement;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Tooltip
 *
 * Non-interactive supplementary content shown on hover and focus after a
 * configurable delay, and on touch when people tap or hold the trigger. It stays
 * while the pointer is over it, and Escape closes it. Renders via Portal into
 * document.body.
 *
 * @example
 * <Tooltip content="Save document" position="top">
 *   <button aria-label="Save"><SaveIcon /></button>
 * </Tooltip>
 */
function Tooltip({
  content,
  position = 'top',
  delay,
  showArrow = false,
  children,
}: TooltipProps) {
  const tooltipId = useId();
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<Place | null>(null);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const isHoldRef = useRef(false);

  const clearShowTimer = useCallback(() => {
    if (showTimerRef.current !== null) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
  }, []);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !tooltipRef.current) return;
    const next = placeByTrigger(triggerRef.current, tooltipRef.current, position);
    setCoords((current) => (isSamePlace(current, next) ? current : next));
  }, [position]);

  const show = useCallback(() => {
    clearShowTimer();
    const wait =
      delay ??
      (tooltipRef.current ? readTime(tooltipRef.current, '--motion-semantic-delay-long') : 0);
    showTimerRef.current = setTimeout(() => {
      setVisible(true);
    }, wait);
  }, [delay, clearShowTimer]);

  const hide = useCallback(() => {
    clearShowTimer();
    setVisible(false);
  }, [clearShowTimer]);

  /* Re-compute position after tooltip becomes visible. */
  useEffect(() => {
    if (visible) {
      updatePosition();
    }
  }, [visible, updatePosition]);
  useFollowTrigger(tooltipRef, visible, updatePosition);

  /* Escape closes only the tooltip, not a dialog around it, so nothing else hears the key.
     A press anywhere else closes it too, because a finger never "leaves" the trigger. */
  useEffect(() => {
    if (!visible) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      hide();
    };
    const handlePress = (event: Event) => {
      const isInside = [triggerRef, tooltipRef].some((ref) => ref.current?.contains(event.target as Node));
      if (!isInside) hide();
    };
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePress, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePress, true);
    };
  }, [visible, hide]);

  /* Clean up timer on unmount. */
  useEffect(() => {
    return () => clearShowTimer();
  }, [clearShowTimer]);

  const child = React.Children.only(children) as React.ReactElement<
    React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }
  >;

  /* The pointer can move onto the tooltip, for example to read it at a high zoom. */
  const handleLeave = (event: React.MouseEvent) => {
    const next = event.relatedTarget as Node | null;
    const isStillOver =
      next instanceof Node &&
      (triggerRef.current?.contains(next) || tooltipRef.current?.contains(next));
    if (isStillOver || (visible && triggerRef.current?.matches(':focus-visible'))) return;
    hide();
  };

  const describedBy = [child.props['aria-describedby'], tooltipId].filter(Boolean).join(' ');

  const cloned = React.cloneElement(child, {
    'aria-describedby': describedBy,
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
      /* Forward existing ref if present */
      const existingRef = (child as { ref?: React.Ref<HTMLElement> }).ref;
      if (typeof existingRef === 'function') {
        existingRef(node);
      } else if (existingRef && typeof existingRef === 'object') {
        (existingRef as React.MutableRefObject<HTMLElement | null>).current = node;
      }
    },
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      show();
      child.props.onMouseEnter?.(e);
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      handleLeave(e);
      child.props.onMouseLeave?.(e);
    },
    /* Holding a finger on the trigger shows the tooltip without pressing the trigger. */
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      isHoldRef.current = false;
      if (e.pointerType === 'touch') {
        clearShowTimer();
        const wait = readTime(e.currentTarget, '--motion-semantic-delay-hold');
        showTimerRef.current = setTimeout(() => {
          isHoldRef.current = true;
          setVisible(true);
        }, wait);
      }
      child.props.onPointerDown?.(e);
    },
    onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType === 'touch') clearShowTimer();
      child.props.onPointerUp?.(e);
    },
    onPointerCancel: (e: React.PointerEvent<HTMLElement>) => {
      if (!isHoldRef.current) clearShowTimer();
      child.props.onPointerCancel?.(e);
    },
    onClickCapture: (e: React.MouseEvent<HTMLElement>) => {
      /* The end of the hold, not a press. A press from the keyboard has no detail. */
      const isHold = isHoldRef.current && e.detail > 0;
      isHoldRef.current = false;
      if (isHold) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      child.props.onClickCapture?.(e);
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      show();
      child.props.onFocus?.(e);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      hide();
      child.props.onBlur?.(e);
    },
  } as React.HTMLAttributes<HTMLElement>);

  const classes = [
    'superui-tooltip',
    visible ? 'superui-tooltip--visible' : 'superui-tooltip--hidden',
    `superui-tooltip--${coords?.side ?? position}`,
  ].join(' ');

  const { top, left } = coords ?? { top: 0, left: 0 };

  return (
    <>
      {cloned}
      <Portal>
        <div
          id={tooltipId}
          ref={tooltipRef}
          role="tooltip"
          className={classes}
          style={{ top, left }}
          onMouseLeave={handleLeave}
        >
          {/* The arrow sits in the middle, so it would miss the trigger anywhere else. Before the
              first time, it would stick out of the corner of the page. */}
          {showArrow && coords && !coords.isShifted && <span className="superui-tooltip__arrow" />}
          {content}
        </div>
      </Portal>
    </>
  );
}

export { Tooltip };
export default Tooltip;
