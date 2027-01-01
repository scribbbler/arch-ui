import React, { forwardRef } from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { useWords } from '../Locale/useWords';
import { BREADCRUMBS_WORDS } from './Breadcrumbs.labels';
import '../page-styles/pageStyles.css';
import './Breadcrumbs.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface BreadcrumbItem {
  /** Visible text for this breadcrumb step. */
  label: string;
  /** The URL this step links to. Without it, the step is plain text. The last one never is a link. */
  href?: string;
}

export interface BreadcrumbsProps {
  /** Ordered array of breadcrumb items. Last item is the current page. */
  items: BreadcrumbItem[];
  /** Separator rendered between items. Defaults to a small arrow. */
  separator?: React.ReactNode;
  /** When true, there is a separator after the last item too. Defaults to false. */
  hasLastSeparator?: boolean;
  /** Names this trail, such as "Order steps", when a page has more than one. Defaults to "Breadcrumbs navigation". */
  'aria-label'?: string;
  /** Additional class names applied to the nav element. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Breadcrumbs
 *
 * Renders an accessible breadcrumb trail inside a `<nav>`. Its name is one of our words:
 * "Breadcrumbs navigation" in English. An earlier item without an address is plain text.
 * The last item is always the current page: it renders as a `<span>` with
 * `aria-current="page"` rather than a link. Separator elements are `aria-hidden`
 * so screen readers only announce the labels.
 *
 * @example
 * <Breadcrumbs
 *   items={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Products', href: '/products' },
 *     { label: 'Widget' },
 *   ]}
 * />
 */
const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, separator = <ChevronRightIcon className="superui-breadcrumbs__arrow" />, hasLastSeparator = false, 'aria-label': ownLabel, className },
  ref
) {
  const { ariaLabel } = useWords('breadcrumbs', BREADCRUMBS_WORDS);
  const classes = ['superui-breadcrumbs', className].filter(Boolean).join(' ');

  return (
    <nav ref={ref} aria-label={ownLabel ?? ariaLabel} className={classes}>
      <ol className="superui-breadcrumbs__list">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isFirst = index === 0;

          return (
            <li key={`${item.label}-${index}`} className="superui-breadcrumbs__item">
              {!isFirst && (
                <span className="superui-breadcrumbs__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
              {isLast ? (
                <span className="superui-breadcrumbs__current" aria-current="page">
                  {item.label}
                </span>
              ) : item.href === undefined ? (
                <span className="superui-breadcrumbs__text">{item.label}</span>
              ) : (
                <a className="superui-breadcrumbs__link" href={item.href}>
                  {item.label}
                </a>
              )}
              {isLast && hasLastSeparator && (
                <span className="superui-breadcrumbs__separator" aria-hidden="true">
                  {separator}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});

export { Breadcrumbs };
export default Breadcrumbs;
