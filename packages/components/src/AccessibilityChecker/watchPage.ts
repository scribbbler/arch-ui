import { HOST_ATTRIBUTE } from './check';

/** The page has to be quiet this long, in milliseconds. */
export const QUIET = 1000;
/** A page that never stops changing is still checked after this long, but never while people type. */
export const LONGEST_WAIT = 10_000;

const INPUTS = ['keydown', 'input', 'pointerdown', 'wheel', 'touchmove'] as const;

const isOwn = (node: Node | null) => {
  const element = node instanceof Element ? node : node?.parentElement;
  return Boolean(element?.closest(`[${HOST_ATTRIBUTE}]`));
};

/** Something moves and will stop. A spinner turns forever, so nothing waits for it. */
const isMoving = () =>
  (document.getAnimations?.() ?? []).some(
    (animation) =>
      animation.playState === 'running' && Number(animation.effect?.getComputedTiming().endTime) !== Infinity
  );

const nextIdle = () =>
  new Promise<void>((resolve) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => resolve(), { timeout: 1000 });
    else setTimeout(resolve, 0);
  });

/**
 * Runs `check` once now, and again after the page changed. It waits until people stop typing,
 * pressing and scrolling, and until movement ends. `check` gets a `pause` to call between its
 * parts. That gives the page a turn, and says false when people started doing something.
 */
export function watchPage(check: (pause: () => Promise<boolean>) => Promise<boolean>) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let changedSince: number | null = null;
  let lastInput = -Infinity;
  let isRunning = false;
  let isStopped = false;

  const wait = (time = QUIET) => {
    clearTimeout(timer);
    if (!isStopped) timer = setTimeout(run, time);
  };

  const run = async () => {
    if (isRunning) return wait();
    const now = performance.now();
    const isBusy = now - lastInput < QUIET;
    const isLate = changedSince !== null && now - changedSince > LONGEST_WAIT;
    if (isBusy || (!isLate && isMoving())) return wait();

    isRunning = true;
    changedSince = null;
    const start = now;
    const isDone = await check(async () => {
      await nextIdle();
      return !isStopped && lastInput < start;
    }).catch(() => false); /* For example when another tool runs axe-core right now. */
    isRunning = false;
    if (!isDone) {
      changedSince ??= start;
      wait();
    }
    return undefined;
  };

  const handleChange = (records: MutationRecord[]) => {
    if (records.every(({ target }) => isOwn(target))) return;
    const isLate = changedSince !== null && performance.now() - changedSince > LONGEST_WAIT;
    changedSince ??= performance.now();
    if (!isLate) wait();
  };
  const handleInput = (event: Event) => {
    if (!isOwn(event.target as Node)) lastInput = performance.now();
  };

  /* Not `style`: animations write it many times a second. */
  const observer = new MutationObserver(handleChange);
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: [
      'class', 'id', 'role', 'alt', 'title', 'href', 'src', 'lang', 'dir', 'hidden', 'disabled', 'tabindex', 'type',
      'for', 'open', 'inert', 'data-theme', 'data-accent', 'aria-label', 'aria-labelledby', 'aria-describedby',
      'aria-hidden', 'aria-expanded', 'aria-controls', 'aria-disabled', 'aria-current',
    ],
  });
  for (const name of INPUTS) window.addEventListener(name, handleInput, { capture: true, passive: true });
  wait();

  return {
    /** Checks right away. */
    checkNow: () => {
      lastInput = -Infinity;
      changedSince = -Infinity;
      wait(0);
    },
    stop: () => {
      isStopped = true;
      clearTimeout(timer);
      observer.disconnect();
      for (const name of INPUTS) window.removeEventListener(name, handleInput, { capture: true });
    },
  };
}
