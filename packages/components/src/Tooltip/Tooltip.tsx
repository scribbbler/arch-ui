import React, {
  useRef,
  useState,
  useCallback,
  useId,
  useEffect,
} from 'react';
import { readTime } from '../motion/readTime';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import { isSamePlace, placeByTrigger, useFollowTrigger, type Place } from '../placement/placeByTrigger';
import { Portal } from '../Portal';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type TooltipLabels } from './Tooltip.labels';
import './Tooltip.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TooltipPosition = 'top' | 'bottom' | 'start' | 'end';
export type TooltipAlign = 'start' | 'center' | 'end';

export interface TooltipProps {
  /** The tooltip content. Must be non-interactive text or static elements. */
  content: React.ReactNode;
  /**
   * Preferred position of the tooltip relative to the trigger. If it has no room there, it
   * goes to another side, so that it stays in the window. Defaults to 'top'.
   */
  position?: TooltipPosition;
  /**
   * Which end of the trigger it lines up with. Above and below, 'start' is where reading starts.
   * Beside the trigger, 'start' is the top and 'end' the bottom. Defaults to 'center'.
   */
  align?: TooltipAlign;
  /**
   * Milliseconds to wait before showing the tooltip after hover or focus.
   * Defaults to the `--motion-semantic-delay-long` token, 300.
   */
  delay?: number;
  /** When true, shows a small arrow that points at the trigger. Defaults to false. */
  showArrow?: boolean;
  /**
   * Shows or hides it from your app. Without it, the tooltip opens and closes by itself. Listen
   * to `onOpenChange` too, or people can't close it.
   */
  isOpen?: boolean;
  /** Shows it at once, before anybody asks. It still closes by itself. Defaults to false. */
  defaultIsOpen?: boolean;
  /** Runs when people open or close it, or when its time is up. */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * Milliseconds after which a tooltip that your app opened closes. The time stops while people
   * point at it or have the focus in it. One that people opened themselves stays.
   */
  hideAfter?: number;
  /** Adds a close button. The tooltip then stays until people close it. Defaults to false. */
  hasCloseButton?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<TooltipLabels>;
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
  align = 'center',
  isOpen,
  defaultIsOpen = false,
  onOpenChange,
  hideAfter,
  hasCloseButton = false,
  labels,
  children,
}: TooltipProps) {
  const words = useWords('tooltip', DEFAULT_LABELS, labels);
  const tooltipId = useId();
  const [ownIsOpen, setOwnIsOpen] = useState(defaultIsOpen);
  const visible = isOpen ?? ownIsOpen;
  /* In a closed tab, for example. There is nothing left to point at. */
  const [isTriggerHidden, setIsTriggerHidden] = useState(false);
  const isShown = visible && !isTriggerHidden;
  const [coords, setCoords] = useState<Place | null>(null);
  const showTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  /* The Portal adds the panel a moment later, so what measures it waits for it. */
  const [isMounted, setIsMounted] = useState(false);
  const setTooltip = useCallback((node: HTMLDivElement | null) => {
    tooltipRef.current = node;
    setIsMounted(node !== null);
  }, []);
  const triggerRef = useRef<HTMLElement | null>(null);
  const isHoldRef = useRef(false);
  /* True when people opened it, by pointing, focus or holding. Then it goes when they leave.
     One that the app opened isn't about the pointer, so it stays. */
  const isAskedForRef = useRef(false);

  /* Closing it gives the focus back to the trigger, which must not open it again. */
  const isReturningRef = useRef(false);

  const latest = useRef({ visible, isOpen, onOpenChange });
  useEffect(() => {
    latest.current = { visible, isOpen, onOpenChange };
    if (!visible) isAskedForRef.current = false;
  });

  const setVisible = useCallback((next: boolean) => {
    if (latest.current.visible === next) return;
    if (next) isAskedForRef.current = true;
    if (latest.current.isOpen === undefined) setOwnIsOpen(next);
    latest.current.onOpenChange?.(next);
  }, []);

  const clearShowTimer = useCallback(() => {
    if (showTimerRef.current !== null) {
      clearTimeout(showTimerRef.current);
      showTimerRef.current = null;
    }
  }, []);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current || !tooltipRef.current) return;
    const isRtl = getComputedStyle(tooltipRef.current).direction === 'rtl';
    const edge = align === 'center' ? align : (align === 'start') !== isRtl ? 'left' : 'right';
    const next = placeByTrigger(
      triggerRef.current,
      tooltipRef.current,
      position,
      edge,
      ({ start: 'top', center: 'center', end: 'bottom' } as const)[align]
    );
    setCoords((current) => (isSamePlace(current, next) ? current : next));
  }, [position, align]);

  const show = useCallback(() => {
    clearShowTimer();
    const wait =
      delay ??
      (tooltipRef.current ? readTime(tooltipRef.current, '--motion-semantic-delay-long') : 0);
    showTimerRef.current = setTimeout(() => {
      setVisible(true);
    }, wait);
  }, [delay, clearShowTimer, setVisible]);

  const hide = useCallback(() => {
    clearShowTimer();
    setVisible(false);
  }, [clearShowTimer, setVisible]);

  /* When the pointer or the focus leaves. */
  const leave = () => {
    clearShowTimer();
    if (isAskedForRef.current && !hasCloseButton) hide();
  };

  /* Re-compute position after tooltip becomes visible. */
  useEffect(() => {
    if (isShown && isMounted) {
      updatePosition();
    }
  }, [isShown, isMounted, updatePosition]);
  useFollowTrigger(tooltipRef, isShown && isMounted, updatePosition);

  /* One that people opened closes with its trigger. One that the app opened comes back with it. */
  useEffect(() => {
    if (!visible || typeof ResizeObserver === 'undefined' || !triggerRef.current) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const isHidden = entry.target.getClientRects().length === 0;
      setIsTriggerHidden(isHidden);
      if (isHidden && isAskedForRef.current) hide();
    });
    observer.observe(triggerRef.current);
    return () => observer.disconnect();
  }, [visible, hide]);

  /* Escape closes only the tooltip, not a dialog around it, so nothing else hears the key.
     A press anywhere else closes it too, because a finger never "leaves" the trigger. */
  useEffect(() => {
    if (!isShown) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      hide();
    };
    const handlePress = (event: Event) => {
      const isInside = [triggerRef, tooltipRef].some((ref) => ref.current?.contains(event.target as Node));
      if (!isInside && !hasCloseButton) hide();
    };
    window.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePress, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePress, true);
    };
  }, [isShown, hide, hasCloseButton]);

  /* Its time only runs while nobody is reading it. */
  const [isHeld, setIsHeld] = useState(false);
  useEffect(() => {
    if (!visible || !hideAfter || isHeld || isAskedForRef.current) return undefined;
    const timer = setTimeout(hide, hideAfter);
    return () => clearTimeout(timer);
  }, [visible, hideAfter, isHeld, hide]);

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
    leave();
  };

  const handleCloseKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    /* Forward, the browser goes on from the trigger to what comes after it. */
    triggerRef.current?.focus();
    if (event.shiftKey) event.preventDefault();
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
      setIsHeld(true);
      show();
      child.props.onMouseEnter?.(e);
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      setIsHeld(false);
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
      setIsHeld(true);
      if (!isReturningRef.current) show();
      isReturningRef.current = false;
      child.props.onFocus?.(e);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      setIsHeld(false);
      leave();
      child.props.onBlur?.(e);
    },
    /* The close button is at the end of the page. The Tab key goes there as if it came next. */
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      child.props.onKeyDown?.(e);
      if (e.key !== 'Tab' || e.shiftKey || e.defaultPrevented || !visible || !closeRef.current) return;
      e.preventDefault();
      closeRef.current.focus();
    },
  } as React.HTMLAttributes<HTMLElement>);

  const classes = [
    'superui-tooltip',
    isShown ? 'superui-tooltip--visible' : 'superui-tooltip--hidden',
    `superui-tooltip--${coords?.side ?? position}`,
    align !== 'center' && `superui-tooltip--align-${align}`,
    hasCloseButton && 'superui-tooltip--closable',
  ]
    .filter(Boolean)
    .join(' ');

  const { top, left } = coords ?? { top: 0, left: 0 };

  return (
    <>
      {cloned}
      <Portal>
        <div
          id={hasCloseButton ? undefined : tooltipId}
          ref={setTooltip}
          role={hasCloseButton ? undefined : 'tooltip'}
          className={classes}
          style={{ top, left }}
          onMouseEnter={() => setIsHeld(true)}
          onMouseLeave={(event) => {
            setIsHeld(false);
            handleLeave(event);
          }}
        >
          {/* The arrow sits in the middle, so it would miss the trigger anywhere else. Before the
              first time, it would stick out of the corner of the page. */}
          {showArrow && coords && !coords.isShifted && <span className="superui-tooltip__arrow" />}
          {hasCloseButton ? (
            <>
              <div id={tooltipId} role="tooltip" className="superui-tooltip__text">{content}</div>
              {isShown && (
                <Button
                  ref={closeRef}
                  kind="tertiary"
                  size="xxsmall"
                  shape="circle"
                  className="superui-tooltip__close"
                  aria-label={words.close}
                  startEnhancer={<CloseIcon />}
                  onKeyDown={handleCloseKeyDown}
                  onFocus={() => setIsHeld(true)}
                  onBlur={() => setIsHeld(false)}
                  onClick={() => {
                    if (closeRef.current === document.activeElement) {
                      isReturningRef.current = true;
                      triggerRef.current?.focus();
                      isReturningRef.current = false;
                    }
                    setIsHeld(false);
                    hide();
                  }}
                />
              )}
            </>
          ) : (
            content
          )}
        </div>
      </Portal>
    </>
  );
}

export type { TooltipLabels } from './Tooltip.labels';
export { DEFAULT_LABELS as DEFAULT_TOOLTIP_LABELS } from './Tooltip.labels';
export { Tooltip };
export default Tooltip;
