import React, { forwardRef, useCallback, useEffect, useId, useRef, useState } from 'react';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { getFocusableElements, isTopmost, registerTrap, useOverlayEscape, useScrollLock } from '../FocusTrap';
import { Heading } from '../Heading';
import { isSamePlace, placeByTrigger, useFollowTrigger, type Place, type Side } from '../placement/placeByTrigger';
import { Portal } from '../Portal';
import { useWords } from '../Locale/useWords';
import { DEFAULT_TOUR_LABELS, type TourLabels } from './Tour.labels';
import './Tour.css';

/* See decisions/0023-let-people-use-the-page-during-a-tour.md. */

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type TourPosition = Side;

/** A ref, a CSS selector, or a function that finds the element. */
export type TourTarget = React.RefObject<Element | null> | string | (() => Element | null);

export interface TourStep {
  title: React.ReactNode;
  /** One or two sentences, or anything else. */
  content?: React.ReactNode;
  /** The part of the page this step is about. Without it, the step is in the middle of the window. */
  target?: TourTarget;
  /** Which side of the target to use, if there is room. Defaults to 'bottom'. */
  position?: TourPosition;
}

export interface TourCloseDetails {
  /** 'done' for the button on the last step, 'skipped' for the cross and Escape. */
  reason: 'done' | 'skipped';
  /** True when people ticked "Don't show again". */
  dontShowAgain: boolean;
}

export interface TourProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** What to show, in order. With one step it is a tip. */
  steps: TourStep[];
  /** Shows the tour, if your app decides. */
  isOpen?: boolean;
  /** Shows the tour at the start, if it closes by itself. Defaults to false. */
  defaultIsOpen?: boolean;
  /** Called when people finish or leave. */
  onClose?: (details: TourCloseDetails) => void;
  /** The step to show, from 0, if your app keeps it. */
  step?: number;
  /** The step to start with. Defaults to 0. */
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Adds a "Don't show again" checkbox. Defaults to false. */
  showDontShowAgain?: boolean;
  /**
   * When true, the tour covers the page: all but the part of the step gets darker, people can't
   * use the page, and Tab stays in the panel. Escape and the cross still end the tour.
   * Defaults to false.
   */
  isBlocking?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<TourLabels>;
}

/* ─── Target ─────────────────────────────────────────────────────────────────── */

/** Finds the target. An element that is hidden counts as missing. */
function findTarget(target: TourTarget | undefined): Element | null {
  if (!target) return null;
  const element =
    typeof target === 'string'
      ? document.querySelector(target)
      : typeof target === 'function'
        ? target()
        : target.current;
  if (!element?.isConnected) return null;
  const { width, height } = element.getBoundingClientRect();
  return width > 0 || height > 0 ? element : null;
}

/** Brings the target into the window, and into every box that scrolls around it. */
function scrollToTarget(target: Element) {
  const { top, bottom } = target.getBoundingClientRect();
  const isInWindow = top >= 0 && bottom <= document.documentElement.clientHeight;
  const isCalm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView?.({
    /* In the middle there is room for the panel. */
    block: isInWindow ? 'nearest' : 'center',
    inline: 'nearest',
    behavior: isCalm ? 'auto' : 'smooth',
  });
}

/** The first thing in the target that Tab can reach. */
const getStop = (target: Element | null): HTMLElement | undefined => {
  if (!(target instanceof HTMLElement)) return undefined;
  const own = target.parentElement
    ? getFocusableElements(target.parentElement).find((element) => element === target)
    : undefined;
  return own ?? getFocusableElements(target)[0];
};

interface Spot {
  place: Place;
  /** The target on the page: top, left, width and height. */
  box: [number, number, number, number];
}

const isSameSpot = (a: Spot | null, b: Spot | null) =>
  a === b || (!!a && !!b && isSamePlace(a.place, b.place) && a.box.every((n, i) => n === b.box[i]));

/* ─── The open tour ──────────────────────────────────────────────────────────── */

type OpenTourProps = Omit<TourProps, 'isOpen' | 'defaultIsOpen' | 'onClose'> & {
  onClose: (details: TourCloseDetails) => void;
};

/** Is there only while the tour is open, so the next time starts from the first step. */
const OpenTour = forwardRef<HTMLDivElement, OpenTourProps>(function OpenTour(
  { steps, onClose, step: stepProp, defaultStep = 0, onStepChange, showDontShowAgain = false, isBlocking = false, labels, className, onKeyDown, ...rest },
  ref
) {
  const text = useWords('tour', DEFAULT_TOUR_LABELS, labels);
  const id = useId();
  const [ownStep, setOwnStep] = useState(defaultStep);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const last = steps.length - 1;
  const index = Math.min(last, Math.max(0, stepProp ?? ownStep));
  const { title, content, target, position = 'bottom' } = steps[index];

  const goTo = (next: number) => {
    setOwnStep(next);
    onStepChange?.(next);
  };

  /* ─── Place ─── */

  const panelRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef(target);
  targetRef.current = target;
  /* Empty until the panel is in the page and placed, so it never shows in the wrong spot. */
  const [isPlaced, setPlaced] = useState(false);
  const [spot, setSpot] = useState<Spot | null>(null);

  const updatePlace = useCallback(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const element = findTarget(targetRef.current);
    let next: Spot | null = null;
    if (element) {
      const { top, left, width, height } = element.getBoundingClientRect();
      next = {
        place: placeByTrigger(element, panel, position),
        box: [top + window.scrollY, left + window.scrollX, width, height],
      };
    }
    setSpot((current) => (isSameSpot(current, next) ? current : next));
    setPlaced(true);
  }, [position]);

  /* Portal adds the panel a moment after the tour opens. So place it when it arrives. */
  const setPanel = useCallback(
    (panel: HTMLDivElement | null) => {
      panelRef.current = panel;
      if (typeof ref === 'function') ref(panel);
      else if (ref) ref.current = panel;
      if (panel) updatePlace();
    },
    /* A new step is placed below. It must not take the panel out of the page. */
    []
  );

  useFollowTrigger(panelRef, isPlaced, updatePlace);

  /* ─── Focus ─── */

  const returnRef = useRef<Element | null>(null);
  useEffect(() => {
    returnRef.current = document.activeElement;
    return () => {
      /* Someone who is already somewhere else stays there. */
      const isFocusLost = !document.activeElement || document.activeElement === document.body;
      if (isFocusLost && returnRef.current instanceof HTMLElement) returnRef.current.focus();
    };
  }, []);

  /* Each step: scroll to its target, place the panel, and move focus to it. */
  useEffect(() => {
    if (!isPlaced) return undefined;
    updatePlace();
    panelRef.current?.focus({ preventScroll: true });
    const element = findTarget(targetRef.current);
    if (!element) return undefined;
    scrollToTarget(element);
    /* The page can move under the panel, such as when a picture loads. */
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updatePlace);
    observer?.observe(element);
    observer?.observe(document.body);
    return () => observer?.disconnect();
  }, [isPlaced, index, updatePlace]);

  /* ─── Keys ─── */

  /* An open tour counts as an overlay, so Escape leaves what is below it open. */
  useEffect(
    () => (isPlaced && panelRef.current ? registerTrap(panelRef.current) : undefined),
    [isPlaced]
  );
  const skip = () => onClose({ reason: 'skipped', dontShowAgain });
  useOverlayEscape(panelRef, true, skip);

  /* The panel is at the end of the page, so Tab needs help to get to the target and back. */
  const handlePanelTab = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.key !== 'Tab' || event.defaultPrevented || !panelRef.current) return;
    if (isBlocking) {
      const stops = getFocusableElements(panelRef.current);
      const isAtStart = document.activeElement === stops[0] || document.activeElement === panelRef.current;
      const isAtEnd = document.activeElement === stops.at(-1);
      if (event.shiftKey ? !isAtStart : !isAtEnd) return;
      event.preventDefault();
      stops.at(event.shiftKey ? -1 : 0)?.focus();
      return;
    }
    if (event.shiftKey) return;
    const stop = getStop(findTarget(target));
    if (!stop || document.activeElement !== getFocusableElements(panelRef.current).at(-1)) return;
    event.preventDefault();
    stop.focus();
  };

  /* The page still scrolls to each part, because the tour does that itself. */
  useScrollLock(isBlocking);

  /* Focus that lands on the covered page comes back, unless something above the tour has it. */
  useEffect(() => {
    if (!isBlocking) return undefined;
    const handleFocus = (event: FocusEvent) => {
      const panel = panelRef.current;
      if (!panel || !isTopmost(panel) || panel.contains(event.target as Node)) return;
      panel.focus({ preventScroll: true });
    };
    document.addEventListener('focusin', handleFocus);
    return () => document.removeEventListener('focusin', handleFocus);
  }, [isBlocking]);

  useEffect(() => {
    if (isBlocking) return undefined;
    const handleTargetTab = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !event.shiftKey || event.defaultPrevented) return;
      const stop = getStop(findTarget(targetRef.current));
      if (!stop || document.activeElement !== stop) return;
      event.preventDefault();
      panelRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('keydown', handleTargetTab);
    return () => document.removeEventListener('keydown', handleTargetTab);
  }, [isBlocking]);

  /* ─── Look ─── */

  const isSingle = steps.length === 1;
  const panelPlace = spot ? { top: spot.place.top, left: spot.place.left } : undefined;
  const ringPlace = spot
    ? { top: spot.box[0], left: spot.box[1], width: spot.box[2], height: spot.box[3] }
    : undefined;

  const classes = [
    'superui-tour',
    isPlaced && 'superui-tour--visible',
    !spot && 'superui-tour--centered',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Portal>
      {isBlocking && (
        <div
          className={`superui-tour__cover${ringPlace ? '' : ' superui-tour__cover--dark'}`}
          aria-hidden="true"
          /* A press on the page doesn't take focus out of the panel. */
          onMouseDown={(event) => event.preventDefault()}
        />
      )}
      {ringPlace && (
        <div
          className={`superui-tour__highlight${isBlocking ? ' superui-tour__highlight--in-the-dark' : ''}`}
          style={ringPlace}
          aria-hidden="true"
        />
      )}
      <div
        {...rest}
        ref={setPanel}
        role="dialog"
        aria-modal={isBlocking || undefined}
        aria-labelledby={`${id}-title`}
        aria-describedby={[!isSingle && `${id}-count`, content && `${id}-content`].filter(Boolean).join(' ') || undefined}
        tabIndex={-1}
        className={classes}
        style={panelPlace}
        onKeyDown={handlePanelTab}
      >
        <div className="superui-tour__header">
          <Heading level={2} size="xsmall" className="superui-tour__title">
            <span id={`${id}-title`}>{title}</span>
          </Heading>
          <Button
            kind="tertiary"
            size="compact"
            shape="square"
            className="superui-tour__close"
            aria-label={isSingle ? text.close : text.skip}
            onClick={skip}
          >
            <CloseIcon />
          </Button>
        </div>
        {content && (
          <div id={`${id}-content`} className="superui-tour__content">
            {content}
          </div>
        )}
        {showDontShowAgain && (
          <Checkbox checked={dontShowAgain} onChange={(event) => setDontShowAgain(event.target.checked)}>
            {text.dontShowAgain}
          </Checkbox>
        )}
        <div className="superui-tour__footer">
          {!isSingle && (
            <span id={`${id}-count`} className="superui-tour__count">
              {text.count(index + 1, steps.length)}
            </span>
          )}
          {index > 0 && (
            <Button kind="secondary" size="compact" onClick={() => goTo(index - 1)}>
              {text.back}
            </Button>
          )}
          <Button
            size="compact"
            onClick={() => (index === last ? onClose({ reason: 'done', dontShowAgain }) : goTo(index + 1))}
          >
            {index === last ? text.done : text.next}
          </Button>
        </div>
      </div>
    </Portal>
  );
});

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Tour
 *
 * Shows people around in a few short steps, or gives one tip. The page stays usable, unless
 * `isBlocking` is set.
 *
 * @example
 * <Tour
 *   isOpen={isOpen}
 *   onClose={() => setIsOpen(false)}
 *   steps={[
 *     { title: 'Find a class', content: 'Search by day or teacher.', target: '#search' },
 *     { title: 'Your bookings', content: 'Change or cancel them here.', target: bookingsRef },
 *   ]}
 * />
 */
const Tour = forwardRef<HTMLDivElement, TourProps>(function Tour(
  { isOpen: isOpenProp, defaultIsOpen = false, onClose, ...rest },
  ref
) {
  const [ownIsOpen, setOwnIsOpen] = useState(defaultIsOpen);
  const isOpen = isOpenProp ?? ownIsOpen;
  if (!isOpen || rest.steps.length === 0) return null;

  return (
    <OpenTour
      {...rest}
      ref={ref}
      onClose={(details) => {
        setOwnIsOpen(false);
        onClose?.(details);
      }}
    />
  );
});

export { Tour };
export default Tour;
