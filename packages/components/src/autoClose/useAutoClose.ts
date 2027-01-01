import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react';
import { readTime } from '../motion/readTime';

/* Closes a Toast or a Snackbar after a while. See decisions/0041-update-an-open-message-in-place.md. */

interface AutoCloseOptions {
  /** Milliseconds until it closes. 0 keeps it open. */
  duration: number;
  /** Changes with the words. New words get their full time to be read. */
  content: string;
  /** When true, the time stops under the mouse and while the keyboard is inside. */
  canPause: boolean;
  /** When true, it closes now. */
  isClosing: boolean;
  /** Called when it is gone. */
  onClose: () => void;
}

export function useAutoClose<Element extends HTMLElement>({
  duration,
  content,
  canPause,
  isClosing,
  onClose,
}: AutoCloseOptions) {
  const elementRef = useRef<Element>(null);
  const [isExiting, setIsExiting] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const remainingRef = useRef(duration);
  const startTimeRef = useRef(0);
  const pausesRef = useRef(new Set<'mouse' | 'keyboard'>());
  const contentRef = useRef(content);

  /* Keep callback ref fresh without restarting timers */
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const stop = useCallback(() => {
    if (timerRef.current === null) return;
    clearTimeout(timerRef.current);
    timerRef.current = null;
    remainingRef.current -= Date.now() - startTimeRef.current;
  }, []);

  /* The exit has its own timer, so nothing that restarts or pauses the auto-dismiss timer
     can stop a closing message from being removed. */
  const dismiss = useCallback(() => {
    if (exitTimerRef.current !== null) return;
    setIsExiting(true);
    /* As long as the exit animation in the stylesheet. */
    const exitDuration = elementRef.current
      ? readTime(elementRef.current, '--motion-semantic-duration-normal')
      : 0;
    exitTimerRef.current = setTimeout(() => onCloseRef.current(), exitDuration);
  }, []);

  const start = useCallback(() => {
    if (timerRef.current !== null || pausesRef.current.size > 0) return;
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      dismiss();
    }, Math.max(0, remainingRef.current));
  }, [dismiss]);

  const stay = useCallback(() => {
    if (exitTimerRef.current !== null) clearTimeout(exitTimerRef.current);
    exitTimerRef.current = null;
  }, []);

  useEffect(() => stay, [stay]);

  useEffect(() => {
    if (contentRef.current !== content) {
      contentRef.current = content;
      /* New words arrived while it was closing, so it stays. */
      if (exitTimerRef.current !== null) {
        stay();
        setIsExiting(false);
      }
    }
    if (duration === 0) return;
    remainingRef.current = duration;
    start();
    return stop;
  }, [duration, content, start, stop, stay]);

  useEffect(() => {
    if (isClosing) dismiss();
  }, [isClosing, dismiss]);

  const pause = (reason: 'mouse' | 'keyboard') => {
    if (!canPause) return;
    pausesRef.current.add(reason);
    stop();
  };

  const resume = (reason: 'mouse' | 'keyboard') => {
    if (pausesRef.current.delete(reason) && duration !== 0) start();
  };

  return {
    elementRef,
    isExiting,
    dismiss,
    pauseHandlers: {
      onMouseEnter: () => pause('mouse'),
      onMouseLeave: () => resume('mouse'),
      /* A click also moves focus, and would keep the message open for good. */
      onFocus: (event: FocusEvent) => {
        if (event.target.matches(':focus-visible')) pause('keyboard');
      },
      onBlur: (event: FocusEvent) => {
        if (!event.currentTarget.contains(event.relatedTarget)) resume('keyboard');
      },
    },
  };
}
