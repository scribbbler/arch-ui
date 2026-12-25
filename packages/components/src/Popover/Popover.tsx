import React, {
  useRef,
  useEffect,
  useCallback,
  useId,
  useState,
} from 'react';
import { readTime } from '../motion/readTime';
import { Portal } from '../Portal';
import { Overlay } from '../Overlay';
import { isSamePlace, placeByTrigger, useFollowTrigger, type Align, type Place } from '../placement/placeByTrigger';
import {
  FocusTrap,
  getFocusableElements,
  registerTrap,
  useOutsideClickAction,
  useOutsidePress,
  useOverlayEscape,
  type InitialFocus,
} from '../FocusTrap';
import './Popover.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type PopoverPosition = 'top' | 'bottom' | 'start' | 'end';
export type PopoverAlign = 'start' | 'center' | 'end';
export type PopoverTriggerType = 'click' | 'hover';

export interface PopoverProps {
  /** The interactive content rendered inside the popover panel. */
  content: React.ReactNode;
  /**
   * Preferred position of the popover relative to the trigger. If it has no room there, it
   * goes to another side, so that it stays in the window. Defaults to 'bottom'.
   */
  position?: PopoverPosition;
  /**
   * The edge of the trigger the panel lines up with, above or below it. Beside the trigger,
   * 'start' and 'end' both line up with its top. Defaults to 'center'.
   */
  align?: PopoverAlign;
  /**
   * When false, people can use the rest of the page while the panel is open. Tab goes from
   * the trigger into the panel, and past its end back to the page. A panel that opens on
   * hover never blocks. Defaults to true.
   */
  isBlocking?: boolean;
  /** When false, a click outside leaves the panel open. For triggerType='click'. Defaults to true. */
  closeOnOutsideClick?: boolean;
  /**
   * What gets focus when the panel opens on click: the first control, the panel itself, or an
   * element of your own. 'none' leaves focus on the trigger, with isBlocking={false} only.
   * Defaults to 'first'.
   */
  initialFocus?: InitialFocus;
  /** Names the panel for screen readers. Without it, the panel has the name of its trigger. */
  'aria-label'?: string;
  /** The id of a heading in the content that names the panel. */
  'aria-labelledby'?: string;
  /** Controls whether the popover is visible. */
  isOpen: boolean;
  /** Called when the popover should close (Escape, outside click). */
  onClose: () => void;
  /** Called when the popover should open (used with triggerType='hover'). */
  onOpen?: () => void;
  /**
   * How the popover is triggered. Defaults to 'click'. With 'hover' it also opens when
   * the trigger gets keyboard focus, and Tab moves on into the panel.
   */
  triggerType?: PopoverTriggerType;
  /** When true, renders an arrow element pointing toward the trigger. Defaults to false. */
  showArrow?: boolean;
  /** Delay in ms before showing the popover on hover or keyboard focus (hover trigger only). Defaults to the `--motion-semantic-delay-short` token, 200. */
  onMouseEnterDelay?: number;
  /** Delay in ms before hiding the popover when the pointer and focus have left (hover trigger only). Defaults to the `--motion-semantic-delay-short` token, 200. */
  onMouseLeaveDelay?: number;
  /** The trigger element. Must be a single focusable React element. */
  children: React.ReactElement;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** The wait before a hover opens or closes the panel. */
const readHoverDelay = (trigger: Element | null) =>
  trigger ? readTime(trigger, '--motion-semantic-delay-short') : 0;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Popover
 *
 * An interactive overlay panel triggered by clicking a reference element.
 * Closes on Escape and outside click. Manages focus on open and close via
 * FocusTrap and focus restoration. With `isBlocking={false}` people can use the rest of the
 * page while it is open.
 *
 * @example
 * <Popover
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   content={<MenuItems />}
 * >
 *   <button onClick={() => setIsOpen(o => !o)}>Open menu</button>
 * </Popover>
 */
function Popover({
  content,
  position = 'bottom',
  align = 'center',
  isBlocking: isBlockingProp = true,
  closeOnOutsideClick = true,
  initialFocus = 'first',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  isOpen,
  onClose,
  onOpen,
  triggerType = 'click',
  showArrow = false,
  onMouseEnterDelay,
  onMouseLeaveDelay,
  children,
}: PopoverProps) {
  const isHover = triggerType === 'hover';
  const isBlocking = isBlockingProp && !isHover;
  const isNonBlocking = !isBlocking && !isHover;
  const popoverId = useId();
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const trapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFocusInsideRef = useRef(false);
  const isReturningFocusRef = useRef(false);
  /* Empty until the panel is placed, so it never shows in the wrong spot. */
  const [coords, setCoords] = useState<Place | null>(null);

  const closeOutside = closeOnOutsideClick || isHover ? onClose : undefined;
  useOutsideClickAction(isHover ? popoverRef : trapRef, closeOutside);
  useOutsidePress(trapRef, triggerRef, isOpen && isNonBlocking ? closeOutside : undefined);
  useOverlayEscape(trapRef, isOpen && isNonBlocking, onClose);

  const updatePlace = useCallback(() => {
    if (!triggerRef.current || !popoverRef.current) return;
    const isRtl = getComputedStyle(triggerRef.current).direction === 'rtl';
    const edge: Align = align === 'center' ? align : (align === 'start') !== isRtl ? 'left' : 'right';
    const next = placeByTrigger(triggerRef.current, popoverRef.current, position, edge);
    setCoords((current) => (isSamePlace(current, next) ? current : next));
  }, [position, align]);

  /* Portal adds the panel to the page a moment after the popover opens. So place it when
     it arrives, not after a fixed wait. A new position runs this again. */
  const setPanel = useCallback(
    (panel: HTMLDivElement | null) => {
      popoverRef.current = panel;
      if (panel) updatePlace();
      else setCoords(null);
    },
    [updatePlace]
  );

  /* A panel that opens on hover doesn't take focus, so it has no focus trap. It still
     counts as an open overlay, so Escape leaves a dialog around it open. */
  const isPlaced = coords !== null;
  useFollowTrigger(popoverRef, isPlaced, updatePlace);

  useEffect(
    () => (isHover && isPlaced && popoverRef.current ? registerTrap(popoverRef.current) : undefined),
    [isHover, isPlaced]
  );

  const clearHoverTimer = useCallback(() => {
    if (hoverTimerRef.current !== null) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = null;
  }, []);

  /* Clean up on unmount, and when the popover opens or closes. */
  useEffect(() => clearHoverTimer, [isOpen, clearHoverTimer]);

  const focusTrigger = useCallback(() => {
    isReturningFocusRef.current = true;
    triggerRef.current?.focus();
    isReturningFocusRef.current = false;
  }, []);

  /* A hover panel that closes with focus inside gives it back to the trigger. */
  useEffect(() => {
    if (!isOpen || !isHover) return undefined;
    return () => {
      const isFocusLost = !document.activeElement || document.activeElement === document.body;
      if (isFocusInsideRef.current && isFocusLost) focusTrigger();
      isFocusInsideRef.current = false;
    };
  }, [isOpen, isHover, focusTrigger]);

  /* Escape key handler. */
  useEffect(() => {
    if (!isOpen || isNonBlocking) return undefined;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isNonBlocking, onClose]);

  /* ─── Hover trigger ────────────────────────────────────────────────────────── */

  const openLater = () => {
    clearHoverTimer();
    if (isOpen) return;
    hoverTimerRef.current = setTimeout(
      () => onOpen?.(),
      onMouseEnterDelay ?? readHoverDelay(triggerRef.current)
    );
  };

  /* Waits, so the pointer can travel from the trigger to the panel. */
  const closeLater = () => {
    clearHoverTimer();
    if (!isOpen) return;
    hoverTimerRef.current = setTimeout(
      onClose,
      onMouseLeaveDelay ?? readHoverDelay(triggerRef.current)
    );
  };

  const isInUse = (state: ':hover' | ':focus-visible') =>
    Boolean(
      triggerRef.current?.matches(state) ||
        popoverRef.current?.matches(state) ||
        popoverRef.current?.querySelector(state)
    );

  const handleMouseLeave = () => {
    if (!isInUse(':focus-visible')) closeLater();
  };

  const handleBlur = (event: React.FocusEvent) => {
    const next = event.relatedTarget;
    const isInside = Boolean(popoverRef.current?.contains(next));
    isFocusInsideRef.current = isInside;
    if (isInside || (next && next === triggerRef.current) || isInUse(':hover')) return;
    closeLater();
  };

  /* The panel is at the end of the page, so Tab needs help to get there and back. */
  const handleTriggerTab = (event: React.KeyboardEvent) => {
    if (event.key !== 'Tab' || event.shiftKey || !isOpen || !popoverRef.current) return;
    const [first] = getFocusableElements(popoverRef.current);
    if (!first) return;
    event.preventDefault();
    first.focus();
  };

  const handlePanelTab = (event: React.KeyboardEvent) => {
    if (event.key !== 'Tab' || event.defaultPrevented || !popoverRef.current) return;
    const focusable = getFocusableElements(popoverRef.current);
    const edge = event.shiftKey ? focusable[0] : focusable[focusable.length - 1];
    const current = document.activeElement;
    const isBeforeFirst = event.shiftKey && current === popoverRef.current;
    if (edge && current !== edge && !isBeforeFirst) return;
    /* Going forward, the browser then moves on from the trigger by itself. */
    if (event.shiftKey) event.preventDefault();
    focusTrigger();
  };

  const child = React.Children.only(children) as React.ReactElement<
    React.HTMLAttributes<HTMLElement> & { ref?: React.Ref<HTMLElement> }
  >;

  const triggerId = child.props.id ?? `${popoverId}-trigger`;
  const triggerProps: Record<string, unknown> = {
    id: triggerId,
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
      const existingRef = (child as { ref?: React.Ref<HTMLElement> }).ref;
      if (typeof existingRef === 'function') existingRef(node);
      else if (existingRef && typeof existingRef === 'object') {
        (existingRef as React.MutableRefObject<HTMLElement | null>).current = node;
      }
    },
    'aria-expanded': isOpen,
    'aria-haspopup': 'dialog',
    ...(isOpen && { 'aria-controls': popoverId }),
  };

  if (isHover) {
    Object.assign(triggerProps, {
      onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
        openLater();
        child.props.onMouseEnter?.(e);
      },
      onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
        handleMouseLeave();
        if (!isOpen) clearHoverTimer();
        child.props.onMouseLeave?.(e);
      },
      onFocus: (e: React.FocusEvent<HTMLElement>) => {
        if (!isReturningFocusRef.current && e.currentTarget.matches(':focus-visible')) openLater();
        child.props.onFocus?.(e);
      },
      onBlur: (e: React.FocusEvent<HTMLElement>) => {
        handleBlur(e);
        if (!isOpen) clearHoverTimer();
        child.props.onBlur?.(e);
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
        child.props.onKeyDown?.(e);
        if (!e.defaultPrevented) handleTriggerTab(e);
      },
    });
  }

  if (isNonBlocking) {
    triggerProps.onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
      child.props.onKeyDown?.(e);
      if (!e.defaultPrevented) handleTriggerTab(e);
    };
  }

  const trigger = React.cloneElement(child, triggerProps as React.HTMLAttributes<HTMLElement>);

  if (!isOpen) return trigger;

  const { top, left } = coords ?? { top: 0, left: 0 };

  const popoverClasses = [
    'superui-popover',
    isPlaced && 'superui-popover--visible',
    isHover && 'superui-popover--hover',
    showArrow && `superui-popover--arrow-${coords?.side ?? position}`,
  ].filter(Boolean).join(' ');

  const hoverProps = {
    onMouseEnter: clearHoverTimer,
    onMouseLeave: handleMouseLeave,
    onFocus: () => {
      isFocusInsideRef.current = true;
      clearHoverTimer();
    },
    onBlur: handleBlur,
    onKeyDown: handlePanelTab,
  };

  const panel = (
    <div
      id={popoverId}
      ref={setPanel}
      role="dialog"
      tabIndex={-1}
      aria-modal={isBlocking || undefined}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy ?? (ariaLabel ? undefined : triggerId)}
      className={popoverClasses}
      style={{ top, left }}
      {...(isNonBlocking && { onKeyDown: handlePanelTab })}
      {...(isHover && hoverProps)}
    >
      {/* The arrow sits in the middle, so it would miss the trigger anywhere else. */}
      {showArrow && align === 'center' && !coords?.isShifted && <div className="superui-popover__arrow" />}
      {content}
    </div>
  );

  return (
    <>
      {trigger}
      <Portal>
        {isHover ? (
          panel
        ) : (
          <>
            {/* Transparent overlay for click-outside detection */}
            {isBlocking && <Overlay transparent onClick={closeOutside} />}
            <FocusTrap
              ref={trapRef}
              active
              restoreFocus
              initialFocus={initialFocus}
              trapsTab={isBlocking}
            >
              {panel}
            </FocusTrap>
          </>
        )}
      </Portal>
    </>
  );
}

export { Popover };
export default Popover;
