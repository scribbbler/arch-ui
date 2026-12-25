import React, { forwardRef, useMemo } from 'react';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { KeyboardDoubleArrowLeftIcon } from '@superuikit/icons/KeyboardDoubleArrowLeftIcon';
import { KeyboardDoubleArrowRightIcon } from '@superuikit/icons/KeyboardDoubleArrowRightIcon';
import { Button, type ButtonSize, type ButtonShape } from '../Button';
import { useLocale } from '../Locale';
import { DEFAULT_LABELS, type PaginationLabels } from './Pagination.labels';
import './Pagination.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type PaginationSize = 'mini' | 'compact' | 'default' | 'large';
export type PaginationShape = 'circle' | 'square';

export interface PaginationProps {
  /** Total number of pages. */
  totalPages: number;
  /** The currently active page (1-indexed). */
  currentPage: number;
  /** Called with the target page number when the user navigates. */
  onChange: (page: number) => void;
  /** Size of the pagination buttons. Defaults to 'compact'. */
  size?: PaginationSize;
  /** Shape of the pagination buttons. Defaults to 'circle'. */
  shape?: PaginationShape;
  /** When true, renders buttons to jump to the first and last pages. */
  showFirstLast?: boolean;
  /** Number of page buttons to show on each side of the current page. Defaults to 1. */
  siblingCount?: number;
  /** Override default labels for internationalisation. */
  labels?: Partial<Omit<PaginationLabels, 'goToPage'>> & { goToPage?: (page: number) => string };
  /** Additional class names applied to the nav element. */
  className?: string;
}

/* ─── Helpers ─────────────────────────────────────────────────────────────────── */

/** Returns the sequence of page numbers and 'ellipsis' placeholders to render. */
function buildPageRange(
  currentPage: number,
  totalPages: number,
  siblingCount: number
): Array<number | 'ellipsis-start' | 'ellipsis-end'> {
  const totalPageNumbers = siblingCount * 2 + 5;

  if (totalPages <= totalPageNumbers) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const siblingStart = Math.max(currentPage - siblingCount, 2);
  const siblingEnd = Math.min(currentPage + siblingCount, totalPages - 1);

  const showStartEllipsis = siblingStart > 2;
  const showEndEllipsis = siblingEnd < totalPages - 1;

  const result: Array<number | 'ellipsis-start' | 'ellipsis-end'> = [1];

  if (showStartEllipsis) {
    result.push('ellipsis-start');
  }

  for (let p = siblingStart; p <= siblingEnd; p++) {
    result.push(p);
  }

  if (showEndEllipsis) {
    result.push('ellipsis-end');
  }

  result.push(totalPages);

  return result;
}

/* ─── Size class map for CSS ─────────────────────────────────────────────────── */

const sizeClassMap: Record<PaginationSize, string> = {
  mini: 'superui-pagination--mini',
  compact: 'superui-pagination--compact',
  default: 'superui-pagination--default',
  large: 'superui-pagination--large',
};

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Pagination
 *
 * Renders a `<nav aria-label="Pagination">` with previous/next controls,
 * numbered page buttons, optional first/last buttons, and ellipsis truncation
 * driven by `siblingCount`.
 *
 * @example
 * <Pagination
 *   totalPages={20}
 *   currentPage={5}
 *   onChange={setPage}
 *   size="compact"
 *   showFirstLast
 *   siblingCount={1}
 * />
 */
const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    totalPages,
    currentPage,
    onChange,
    size = 'compact',
    shape = 'circle',
    showFirstLast = false,
    siblingCount = 1,
    labels,
    className,
  },
  ref
) {
  const locale = useLocale();
  const mergedLabels = {
    ...DEFAULT_LABELS,
    previousPage: locale.pagination.prev,
    nextPage: locale.pagination.next,
    ...labels,
  };
  const pages = useMemo(
    () => buildPageRange(currentPage, totalPages, siblingCount),
    [currentPage, totalPages, siblingCount]
  );

  const isPrevDisabled = currentPage <= 1;
  const isNextDisabled = currentPage >= totalPages;

  // PaginationSize and ButtonSize have identical values; cast for type compatibility.
  const btnSize = size as ButtonSize;
  const btnShape = shape as ButtonShape;

  const classes = ['superui-pagination', sizeClassMap[size], className].filter(Boolean).join(' ');

  return (
    <nav ref={ref} aria-label={mergedLabels.pagination} className={classes}>
      <ol className="superui-pagination__list">
        {/* First page */}
        {showFirstLast && (
          <li className="superui-pagination__item">
            <Button
              kind="tertiary"
              size={btnSize}
              shape={btnShape}
              aria-label={mergedLabels.firstPage}
              disabled={isPrevDisabled}
              onClick={() => {
                if (!isPrevDisabled) onChange(1);
              }}
              startEnhancer={<KeyboardDoubleArrowLeftIcon />}
            />
          </li>
        )}

        {/* Previous page */}
        <li className="superui-pagination__item">
          <Button
            kind="tertiary"
            size={btnSize}
            shape={btnShape}
            aria-label={mergedLabels.previousPage}
            disabled={isPrevDisabled}
            onClick={() => {
              if (!isPrevDisabled) onChange(currentPage - 1);
            }}
            startEnhancer={<ChevronLeftIcon />}
          />
        </li>

        {/* Page numbers and ellipses */}
        {pages.map((page, index) => {
          if (page === 'ellipsis-start' || page === 'ellipsis-end') {
            return (
              <li key={page} className="superui-pagination__item">
                <span className="superui-pagination__ellipsis" aria-hidden="true">
                  …
                </span>
              </li>
            );
          }

          const isCurrent = page === currentPage;

          return (
            <li key={page} className="superui-pagination__item">
              <Button
                kind={isCurrent ? 'primary' : 'tertiary'}
                size={btnSize}
                shape={btnShape}
                aria-label={mergedLabels.goToPage(page)}
                aria-current={isCurrent ? 'page' : undefined}
                onClick={() => {
                  if (!isCurrent) onChange(page);
                }}
              >
                {page}
              </Button>
            </li>
          );
        })}

        {/* Next page */}
        <li className="superui-pagination__item">
          <Button
            kind="tertiary"
            size={btnSize}
            shape={btnShape}
            aria-label={mergedLabels.nextPage}
            disabled={isNextDisabled}
            onClick={() => {
              if (!isNextDisabled) onChange(currentPage + 1);
            }}
            startEnhancer={<ChevronRightIcon />}
          />
        </li>

        {/* Last page */}
        {showFirstLast && (
          <li className="superui-pagination__item">
            <Button
              kind="tertiary"
              size={btnSize}
              shape={btnShape}
              aria-label={mergedLabels.lastPage}
              disabled={isNextDisabled}
              onClick={() => {
                if (!isNextDisabled) onChange(totalPages);
              }}
              startEnhancer={<KeyboardDoubleArrowRightIcon />}
            />
          </li>
        )}
      </ol>
    </nav>
  );
});

export { Pagination };
export type { PaginationLabels } from './Pagination.labels';
export { DEFAULT_LABELS as DEFAULT_PAGINATION_LABELS } from './Pagination.labels';
export default Pagination;
