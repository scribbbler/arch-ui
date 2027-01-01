import { forwardRef, useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { isRtl } from '../motion/isRtl';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type PageControlLabels } from './PageControl.labels';
import './PageControl.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type PageControlSize = 'small' | 'medium' | 'large';

export interface PageControlProps {
  /** Total number of pages (dots) to render. */
  numPages: number;
  /** The page now, from 0, if your app keeps it. */
  currentPage?: number;
  /** The page to start with, from 0, if the dots keep it themselves. Defaults to 0. */
  defaultPage?: number;
  /** Called when the user selects a different page dot. */
  onChange?: (page: number) => void;
  /** Size of the dots. Defaults to 'medium'. */
  size?: PageControlSize;
  /**
   * The most dots to show. With more pages, the dots move along, and small dots at the ends
   * say that there are more. Defaults to all pages.
   */
  maxDots?: number;
  /**
   * Keeps the dots the same in both themes, for a background that doesn't change with them:
   * 'light' for a light one, 'dark' for a dark one. Follows the theme of the page without it.
   */
  theme?: 'light' | 'dark';
  /** When true, a fill behind the dots keeps them easy to see on a photo. Defaults to false. */
  hasBackground?: boolean;
  /** When true, people can't change the page. Defaults to false. */
  disabled?: boolean;
  /** Words to translate or change. */
  labels?: Partial<PageControlLabels>;
  /** Additional CSS class names applied to the root element. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PageControl
 *
 * A dot-based page indicator for carousels and onboarding flows. Each dot is
 * an interactive button following the ARIA tab pattern for keyboard navigation.
 *
 * @example
 * <PageControl numPages={5} currentPage={currentPage} onChange={setCurrentPage} />
 */
const PageControl = forwardRef<HTMLDivElement, PageControlProps>(function PageControl(
  {
    numPages,
    currentPage: currentPageProp,
    defaultPage = 0,
    onChange,
    size = 'medium',
    maxDots,
    theme,
    hasBackground = false,
    disabled = false,
    labels,
    className,
  },
  ref
) {
  const [ownPage, setOwnPage] = useState(defaultPage);
  const currentPage = currentPageProp ?? ownPage;
  const goTo = useCallback(
    (page: number) => {
      setOwnPage(page);
      onChange?.(page);
    },
    [onChange]
  );

  const dotRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const focusDot = useCallback((index: number) => {
    const btn = dotRefs.current[index];
    if (btn) btn.focus();
  }, []);

  const words = useWords('pageControl', DEFAULT_LABELS, labels);

  /* The dots in view, with the current page in the middle where possible. */
  const count = Math.min(numPages, Math.max(1, maxDots ?? numPages));
  const first = Math.min(Math.max(0, currentPage - Math.floor(count / 2)), numPages - count);
  const last = first + count - 1;
  const isWindow = count < numPages;

  /* The dot for the next page may not be there yet when a key asks for it. */
  const wantsFocusRef = useRef(false);
  useLayoutEffect(() => {
    if (wantsFocusRef.current) focusDot(currentPage);
    wantsFocusRef.current = false;
  }, [currentPage, focusDot]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
      let nextIndex: number | null = null;

      const isSwapped = isRtl(event.currentTarget);
      if (event.key === (isSwapped ? 'ArrowLeft' : 'ArrowRight')) {
        event.preventDefault();
        nextIndex = index < numPages - 1 ? index + 1 : 0;
      } else if (event.key === (isSwapped ? 'ArrowRight' : 'ArrowLeft')) {
        event.preventDefault();
        nextIndex = index > 0 ? index - 1 : numPages - 1;
      } else if (event.key === 'Home') {
        event.preventDefault();
        nextIndex = 0;
      } else if (event.key === 'End') {
        event.preventDefault();
        nextIndex = numPages - 1;
      }

      if (nextIndex !== null) {
        wantsFocusRef.current = nextIndex !== currentPage;
        focusDot(nextIndex);
        goTo(nextIndex);
      }
    },
    [numPages, currentPage, goTo, focusDot]
  );

  const rootClasses = [
    'superui-page-control',
    size !== 'medium' && `superui-page-control--${size}`,
    hasBackground && 'superui-page-control--bg-protection',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={ref}
      className={rootClasses}
      data-theme={theme}
      role="tablist"
      aria-label={words.pages}
      aria-disabled={disabled || undefined}
    >
      {Array.from({ length: count }, (_, position) => {
        const index = first + position;
        const isActive = index === currentPage;
        const isEnd = !isActive && ((index === first && first > 0) || (index === last && last < numPages - 1));
        const dotClasses = [
          'superui-page-control__dot',
          isActive && 'superui-page-control__dot--active',
          isEnd && 'superui-page-control__dot--end',
          disabled && 'superui-page-control__dot--disabled',
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <button
            key={index}
            ref={(el) => {
              dotRefs.current[index] = el;
            }}
            role="tab"
            type="button"
            className={dotClasses}
            aria-selected={isActive}
            aria-label={words.page(index + 1, numPages)}
            aria-setsize={isWindow ? numPages : undefined}
            aria-posinset={isWindow ? index + 1 : undefined}
            disabled={disabled}
            tabIndex={isActive ? 0 : -1}
            onClick={() => goTo(index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
          />
        );
      })}
    </div>
  );
});

export { PageControl };
export type { PageControlLabels } from './PageControl.labels';
export { DEFAULT_LABELS as DEFAULT_PAGE_CONTROL_LABELS } from './PageControl.labels';
export default PageControl;
