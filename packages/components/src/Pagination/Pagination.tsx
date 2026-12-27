import { forwardRef, useId, useMemo, useState } from 'react';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { KeyboardDoubleArrowLeftIcon } from '@superuikit/icons/KeyboardDoubleArrowLeftIcon';
import { KeyboardDoubleArrowRightIcon } from '@superuikit/icons/KeyboardDoubleArrowRightIcon';
import { Button, type ButtonSize, type ButtonShape } from '../Button';
import { Select } from '../Select';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type PaginationLabels } from './Pagination.labels';
import { useFewerPages } from './useFewerPages';
import '../page-styles/pageStyles.css';
import './Pagination.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type PaginationSize = 'xsmall' | 'small' | 'medium' | 'large';
export type PaginationShape = 'circle' | 'square';

export interface PaginationProps {
  /** Total number of pages. */
  totalPages: number;
  /** The page now, from 1, if your app keeps it. */
  currentPage?: number;
  /** The page at the start, from 1, if the component keeps it itself. Defaults to 1. */
  defaultPage?: number;
  /** Called with the target page number when the user navigates. */
  onChange?: (page: number) => void;
  /** Size of the pagination buttons. Defaults to 'small'. */
  size?: PaginationSize;
  /** Shape of the pagination buttons. Defaults to 'square', which has the corners of any other button. */
  shape?: PaginationShape;
  /** When true, renders buttons to jump to the first and last pages. */
  showFirstLast?: boolean;
  /**
   * Number of page buttons to show on each side of the current page. Defaults to 1. When the row
   * doesn't fit on one line, it shows fewer.
   */
  siblingCount?: number;
  /**
   * When true, people pick the page from a list, such as "3 of 20", instead of numbers in a
   * row. Good for phones, and for many pages. Defaults to false.
   */
  hasPagePicker?: boolean;
  /** How many rows a page can have, such as [10, 25, 50]. Shows a list to pick from. */
  pageSizes?: number[];
  /** How many rows a page has now, if your app keeps it. */
  pageSize?: number;
  /** How many rows a page has at the start, if the component keeps it. Defaults to the first of `pageSizes`. */
  defaultPageSize?: number;
  /** Called when people pick another number of rows. Go to the right page yourself, mostly the first. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Override default labels for internationalisation. */
  labels?: Partial<PaginationLabels>;
  /** Names these pages, such as "Pages of orders", when a page has more than one. Wins over `labels`. */
  'aria-label'?: string;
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

/** The pages for a row that is too long: fewer beside the current one, then the current and the last, then only the current one. */
function shortenPageRange(
  currentPage: number,
  totalPages: number,
  siblingCount: number,
  times: number
): ReturnType<typeof buildPageRange> {
  if (times <= siblingCount) return buildPageRange(currentPage, totalPages, siblingCount - times);
  if (times > siblingCount + 1) return [currentPage];
  const [from, to] = currentPage === totalPages ? [1, totalPages] : [currentPage, totalPages];
  const hasGap = to - from > 1;
  return [from, ...(hasGap ? ['ellipsis-end' as const] : []), ...(to > from ? [to] : [])];
}

/* ─── Size class map for CSS ─────────────────────────────────────────────────── */

const sizeClassMap: Record<PaginationSize, string> = {
  xsmall: 'superui-pagination--xsmall',
  small: 'superui-pagination--small',
  medium: 'superui-pagination--medium',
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
 *   size="small"
 *   showFirstLast
 *   siblingCount={1}
 * />
 */
const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    totalPages,
    currentPage: currentPageProp,
    defaultPage = 1,
    onChange: onChangeProp,
    size = 'small',
    shape = 'square',
    showFirstLast = false,
    siblingCount = 1,
    hasPagePicker = false,
    pageSizes,
    pageSize: pageSizeProp,
    defaultPageSize,
    onPageSizeChange,
    labels,
    'aria-label': ariaLabel,
    className,
  },
  ref
) {
  const [ownPage, setOwnPage] = useState(defaultPage);
  const [ownPageSize, setOwnPageSize] = useState(defaultPageSize);
  /* With fewer pages than before, the last one is the closest. */
  const currentPage = currentPageProp ?? Math.max(1, Math.min(ownPage, totalPages));
  const pageSize = pageSizeProp ?? ownPageSize;
  const onChange = (page: number) => {
    setOwnPage(page);
    onChangeProp?.(page);
  };

  const id = useId();
  const mergedLabels = useWords('pagination', DEFAULT_LABELS, labels);
  const ofPages = mergedLabels.ofPages(totalPages);
  /* With a list to pick from, first the jumps go, because the list has these pages too. Then the
     number of pages, and then the list: only the current page is left, as in a row of numbers. */
  const pickerSteps = showFirstLast ? 3 : 2;
  const [listRef, times] = useFewerPages(
    (hasPagePicker
      ? ['picker', ofPages, size, showFirstLast]
      : [currentPage, totalPages, siblingCount, size, showFirstLast]
    ).join(),
    hasPagePicker ? pickerSteps : siblingCount + 2
  );
  const hasJumps = showFirstLast && !(hasPagePicker && times > 0);
  const isPickerShown = hasPagePicker && times < pickerSteps;
  const isShortPicker = isPickerShown && times === pickerSteps - 1;
  const pages = useMemo(
    () => (hasPagePicker ? [currentPage] : shortenPageRange(currentPage, totalPages, siblingCount, times)),
    [currentPage, hasPagePicker, totalPages, siblingCount, times]
  );

  const isPrevDisabled = currentPage <= 1;
  const isNextDisabled = currentPage >= totalPages;

  // PaginationSize and ButtonSize have identical values; cast for type compatibility.
  const btnSize = size as ButtonSize;
  const btnShape = shape as ButtonShape;

  const classes = ['superui-pagination', sizeClassMap[size], className].filter(Boolean).join(' ');

  return (
    <nav ref={ref} aria-label={ariaLabel ?? mergedLabels.pagination} className={classes}>
      {pageSizes && pageSizes.length > 0 && (
        <span className="superui-pagination__picker superui-pagination__rows">
          <label htmlFor={`${id}-rows`}>{mergedLabels.rowsPerPage}</label>
          <Select
            id={`${id}-rows`}
            size={size}
            value={pageSize ?? pageSizes[0]}
            onChange={(event) => {
              const count = Number(event.target.value);
              setOwnPageSize(count);
              onPageSizeChange?.(count);
            }}
          >
            {pageSizes.map((count) => (
              <option key={count} value={count}>
                {count}
              </option>
            ))}
          </Select>
        </span>
      )}
      <ol ref={listRef} className="superui-pagination__list">
        {/* First page */}
        {hasJumps && (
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
        {isPickerShown && (
          <li
            className={`superui-pagination__item superui-pagination__picker${isShortPicker ? ' superui-pagination__picker--short' : ''}`}
          >
            <Select
              aria-label={mergedLabels.page}
              size={size}
              value={currentPage}
              onChange={(event) => onChange(Number(event.target.value))}
            >
              {Array.from({ length: totalPages }, (_, index) => (
                <option key={index} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </Select>
            {isShortPicker ? <VisuallyHidden>{ofPages}</VisuallyHidden> : <span>{ofPages}</span>}
          </li>
        )}
        {!isPickerShown && pages.map((page) => {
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
        {hasJumps && (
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
