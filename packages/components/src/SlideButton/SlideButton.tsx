import React, { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { useAnnouncer } from '../announcer';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_SLIDE_BUTTON_LABELS, type SlideButtonLabels } from './SlideButton.labels';
import './SlideButton.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type SlideButtonStatus = 'ready' | 'loading' | 'done' | 'failed';

export interface SlideButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick' | 'type'> {
  /** What sliding does, such as "Slide to book". */
  children: React.ReactNode;
  /**
   * Runs the action, after a slide or a second press. Return a promise and the button shows
   * that it is loading, then done or failed.
   */
  onConfirm?: () => unknown;
  /** Where the action is, if your app keeps track of it. */
  status?: SlideButtonStatus;
  /** Called when the button moves to another status by itself. */
  onStatusChange?: (status: SlideButtonStatus) => void;
  /** 'danger' is red, for something urgent that people can start again. Never for deleting. Defaults to 'primary'. */
  kind?: 'primary' | 'danger';
  /** How far to slide: 'easy' is half way, 'firm' almost all the way. Defaults to 'firm'. */
  effort?: 'easy' | 'firm';
  /** Defaults to 'medium'. */
  size?: 'medium' | 'large';
  /** Replaces the built-in words. */
  labels?: Partial<SlideButtonLabels>;
}

const NEEDED = { easy: 0.5, firm: 0.9 };

/** A double click is one press, not a confirmation. */
const PRESS_PAUSE = 500;

/** Pixels the pointer can shake before a press becomes a slide. */
const SHAKE = 3;

interface Drag {
  pointerId: number;
  startX: number;
  travel: number;
  isSliding: boolean;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SlideButton
 *
 * A button that people slide to confirm. People who can't slide press it twice.
 *
 * @example
 * <SlideButton onConfirm={() => bookClass()}>Slide to book</SlideButton>
 */
const SlideButton = forwardRef<HTMLButtonElement, SlideButtonProps>(function SlideButton(
  {
    children,
    onConfirm,
    status: statusProp,
    onStatusChange,
    kind = 'primary',
    effort = 'firm',
    size = 'medium',
    disabled = false,
    labels,
    className,
    onBlur,
    onKeyDown,
    'aria-describedby': describedBy,
    ...rest
  },
  ref
) {
  const text = useWords('slideButton', DEFAULT_SLIDE_BUTTON_LABELS, labels);
  const hintId = useId();
  const railRef = useRef<HTMLSpanElement>(null);
  const [ownStatus, setOwnStatus] = useState<SlideButtonStatus>('ready');
  const status = statusProp ?? ownStatus;
  const isWaiting = status === 'ready' || status === 'failed';
  const canConfirm = isWaiting && !disabled;

  const setStatus = (next: SlideButtonStatus) => {
    setOwnStatus(next);
    onStatusChange?.(next);
  };

  const confirm = () => {
    setArmed(false);
    const result = onConfirm?.();
    if (result instanceof Promise) {
      setStatus('loading');
      result.then(
        () => setStatus('done'),
        () => setStatus('failed')
      );
    } else {
      setStatus('done');
    }
  };

  /* ─── Say it ─── */

  const announce = useAnnouncer();
  const lastStatus = useRef(status);
  useEffect(() => {
    const isNew = lastStatus.current !== status;
    lastStatus.current = status;
    if (isNew && status !== 'ready') announce(text[status]);
  });

  /* ─── Slide ─── */

  const dragRef = useRef<Drag | null>(null);
  const hasSlidRef = useRef(false);
  /* How far the handle is, from 0 to 1. Null when nobody holds it. */
  const [slide, setSlide] = useState<number | null>(null);
  const isFarEnough = slide !== null && slide >= NEEDED[effort];

  const getSlide = (event: React.PointerEvent<HTMLSpanElement>, { startX, travel }: Drag) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const distance = (event.clientX - startX) * (isRtl ? -1 : 1);
    return travel > 0 ? Math.min(1, Math.max(0, distance / travel)) : 0;
  };

  const startSlide = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (!canConfirm || !event.isPrimary || event.button !== 0 || !railRef.current) return;
    const handle = event.currentTarget;
    /* Keeps the slide going when the pointer leaves the button. */
    handle.setPointerCapture?.(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      travel: railRef.current.getBoundingClientRect().width - handle.getBoundingClientRect().width,
      isSliding: false,
    };
  };

  const moveSlide = (event: React.PointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    if (!drag.isSliding && Math.abs(event.clientX - drag.startX) <= SHAKE) return;
    drag.isSliding = true;
    setArmed(false);
    setSlide(getSlide(event, drag));
  };

  const endSlide = (event: React.PointerEvent<HTMLSpanElement>) => {
    const drag = dragRef.current;
    if (drag?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setSlide(null);
    if (!drag.isSliding) return;
    /* The browser sends a click after a slide. That is not a press. */
    hasSlidRef.current = true;
    setTimeout(() => {
      hasSlidRef.current = false;
    });
    if (event.type === 'pointerup' && getSlide(event, drag) >= NEEDED[effort] && canConfirm) confirm();
  };

  /* ─── Press twice ─── */

  const [isArmed, setArmed] = useState(false);
  const armedAtRef = useRef(0);
  const isArmedNow = isArmed && canConfirm;

  const handleClick = () => {
    if (!canConfirm || hasSlidRef.current) return;
    if (!isArmed) {
      setArmed(true);
      armedAtRef.current = performance.now();
      announce(text.pressAgain);
    } else if (performance.now() - armedAtRef.current >= PRESS_PAUSE) {
      confirm();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    /* A key that is held down is one press. */
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
    if (event.key === 'Escape' && isArmedNow) {
      event.stopPropagation();
      setArmed(false);
    }
  };

  /* Not every browser moves focus to a button that is tapped, so blur is not enough. */
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!isArmedNow) return undefined;
    const handlePointerDown = (event: PointerEvent) => {
      if (!buttonRef.current?.contains(event.target as Node)) setArmed(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isArmedNow]);

  /* ─── Look ─── */

  const message = isArmedNow ? text.pressAgain : status === 'ready' ? null : text[status];
  const position = slide ?? (isWaiting ? 0 : 1);
  const cssVars = {
    '--superui-slide-position': position,
    '--superui-slide-label': 1 - (slide ?? 0),
  } as React.CSSProperties;

  const classes = [
    'superui-slide-button',
    `superui-slide-button--${size}`,
    `superui-slide-button--${kind}`,
    `superui-slide-button--${status}`,
    slide !== null && 'superui-slide-button--sliding',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...rest}
      ref={(node) => {
        buttonRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      type="button"
      className={classes}
      disabled={disabled}
      /* Not disabled, so that focus stays here and the news is heard. */
      aria-disabled={!isWaiting || undefined}
      aria-busy={status === 'loading' || undefined}
      aria-describedby={[isWaiting && !isArmedNow && hintId, describedBy].filter(Boolean).join(' ') || undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onBlur={(event) => {
        setArmed(false);
        onBlur?.(event);
      }}
    >
      <span className="superui-slide-button__label" style={cssVars}>
        {message ? (
          <>
            <VisuallyHidden>{children}</VisuallyHidden> {message}
          </>
        ) : (
          children
        )}
      </span>
      <span ref={railRef} className="superui-slide-button__rail" style={cssVars}>
        <span
          className="superui-slide-button__handle"
          onPointerDown={startSlide}
          onPointerMove={moveSlide}
          onPointerUp={endSlide}
          onPointerCancel={endSlide}
        >
          {status === 'loading' ? (
            <span className="superui-slide-button__spinner" />
          ) : status === 'done' || isFarEnough ? (
            <CheckIcon />
          ) : (
            <ArrowForwardIcon className="superui-slide-button__arrow" />
          )}
        </span>
      </span>
      <span id={hintId} hidden>
        {text.hint}
      </span>
    </button>
  );
});

export { SlideButton };
export default SlideButton;
