import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/* See decisions/0029-announce-ai-answers-once-and-let-people-scroll.md. */

/** Close enough to the end to count as there, in pixels. A little more than one line of text. */
const NEAR = 32;

/** A question taller than this share of the space would push its answer out of view. */
const TALL_QUESTION = 1 / 3;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * - `answer`: go down with the new words, until the question is at the top.
 * - `end`: always show the last line.
 * - `null`: people are reading, so don't move.
 */
type Follow = 'answer' | 'end' | null;

/** Where the last question starts, or its answer if the question is tall. */
function findAnchor(messages: HTMLCollectionOf<Element>, space: number): Element {
  const last = messages[messages.length - 1];
  const before = messages[messages.length - 2];
  const isAnswer = !last.classList.contains('superui-ai-message--person');
  const hasShortQuestion =
    before?.classList.contains('superui-ai-message--person') &&
    before.getBoundingClientRect().height < space * TALL_QUESTION;
  return isAnswer && hasShortQuestion ? before : last;
}

export function useFollowLatest(
  logRef: RefObject<HTMLDivElement | null>,
  contentRef: RefObject<HTMLDivElement | null>
) {
  const followRef = useRef<Follow>('end');
  const questionRef = useRef<Element | null | undefined>(undefined);
  const lastRef = useRef<Element | null>(null);
  /** Where this code last put the scroll position. A scroll event from there is not a person's. */
  const placedRef = useRef(0);
  const [hasMore, setHasMore] = useState(false);
  const [isCutOff, setIsCutOff] = useState(false);

  const update = useCallback(() => {
    const log = logRef.current;
    if (!log) return;
    const messages = log.getElementsByClassName('superui-ai-message');
    const questions = log.getElementsByClassName('superui-ai-message--person');
    const last = messages[messages.length - 1] ?? null;
    const question = questions[questions.length - 1] ?? null;
    const isFirstTime = questionRef.current === undefined;

    if (!isFirstTime) {
      /* A new question always comes into view. A new answer does if people are at the end. */
      const isNewQuestion = question !== null && question !== questionRef.current;
      const isNewAnswer = last !== null && last !== lastRef.current && followRef.current !== null;
      if (isNewQuestion || isNewAnswer) followRef.current = 'answer';
    }
    questionRef.current = question;
    lastRef.current = last;

    const end = log.scrollHeight - log.clientHeight;
    if (last && followRef.current) {
      let target = end;
      if (followRef.current === 'answer') {
        const gap = parseFloat(getComputedStyle(log).scrollPaddingBlockStart) || 0;
        const anchor = findAnchor(messages, log.clientHeight);
        const top = anchor.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - gap;
        target = Math.max(0, Math.min(end, top));
      }
      if (Math.abs(log.scrollTop - target) >= 1) log.scrollTop = target;
      placedRef.current = log.scrollTop;
    }
    setHasMore(last !== null && end - log.scrollTop > NEAR);
    setIsCutOff(end > 0);
  }, [logRef]);

  /* With every render, before people see it. */
  useIsomorphicLayoutEffect(update);

  /* Also when a picture loads, the window turns, or an on-screen keyboard opens. */
  useEffect(() => {
    if (typeof ResizeObserver === 'undefined' || !logRef.current || !contentRef.current) return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(logRef.current);
    observer.observe(contentRef.current);
    return () => observer.disconnect();
  }, [logRef, contentRef, update]);

  const handleScroll = () => {
    const log = logRef.current;
    if (!log) return;
    const isAtEnd = log.scrollHeight - log.clientHeight - log.scrollTop <= NEAR;
    const moved = log.scrollTop - placedRef.current;
    /* When text gets shorter, the browser moves up by itself. That is not a person either. */
    const isOurs = Math.abs(moved) < 1 || (moved < 0 && isAtEnd);
    if (!isOurs) {
      followRef.current = isAtEnd ? 'end' : null;
      placedRef.current = log.scrollTop;
    }
    setHasMore(lastRef.current !== null && !isAtEnd);
  };

  const jumpToLatest = () => {
    followRef.current = 'end';
    update();
  };

  return { hasMore, isCutOff, handleScroll, jumpToLatest };
}
