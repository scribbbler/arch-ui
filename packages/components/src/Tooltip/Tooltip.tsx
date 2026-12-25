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
  /** The trigger element. Must be a single focusable React element. */
  children: React.ReactElement;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Tooltip
 *
 * Non-interactive supplementary content shown on hover and focus after a
 * configurable delay. Renders via Portal into document.body.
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
  children,
}: TooltipProps) {
  const tooltipId = useId();
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<Place | null>(null);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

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

  /* Clean up timer on unmount. */
  useEffect(() => {
    return () => clearShowTimer();
  }, [clearShowTimer]);

  const child = React.Children.only(children) as React.ReactElement<
    React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }
  >;

  const cloned = React.cloneElement(child, {
    'aria-describedby': tooltipId,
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
      hide();
      child.props.onMouseLeave?.(e);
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

  const { top, left } = coords ?? { top: 0, left: 0 };

  return (
    <>
      {cloned}
      <Portal>
        <div
          id={tooltipId}
          ref={tooltipRef}
          role="tooltip"
          className={`superui-tooltip ${visible ? 'superui-tooltip--visible' : 'superui-tooltip--hidden'}`}
          style={{ top, left }}
        >
          {content}
        </div>
      </Portal>
    </>
  );
}

export { Tooltip };
export default Tooltip;
