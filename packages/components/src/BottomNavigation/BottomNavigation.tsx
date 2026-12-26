import React, { forwardRef, useState } from 'react';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Sheet } from '../Sheet';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type BottomNavigationLabels } from './BottomNavigation.labels';
import '../page-styles/pageStyles.css';
import './BottomNavigation.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface BottomNavItem {
  /** Unique key identifying this navigation item. */
  key: string;
  /** Visible text label for the tab. */
  label: string;
  /** Icon element rendered above the label. */
  icon: React.ReactNode;
  /** Another icon for the current place, such as the filled one. */
  activeIcon?: React.ReactNode;
  /** A number or a short word on the icon, such as unread messages. Pass true for a dot. */
  badge?: string | number | boolean;
  /** An address. The item is then a link instead of a button. */
  href?: string;
}

export interface BottomNavigationProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Array of navigation items to render as bottom tabs. */
  items?: BottomNavItem[];
  /** The key of the currently active tab. */
  activeKey?: string;
  /** Callback fired when a tab is selected. */
  onChange?: (key: string) => void;
  /**
   * The most places in the bar. When there are more items, the last place is "More", which
   * opens a sheet with the rest. Defaults to all items.
   */
  maxItems?: number;
  /** The link of your router, for items with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** Words to translate or change. */
  labels?: Partial<BottomNavigationLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * BottomNavigation
 *
 * Mobile bottom tab bar navigation for switching between top-level views.
 *
 * @example
 * <BottomNavigation
 *   items={[
 *     { key: 'home', label: 'Home', icon: <HomeIcon /> },
 *     { key: 'search', label: 'Search', icon: <SearchIcon /> },
 *   ]}
 *   activeKey="home"
 *   onChange={(key) => console.log(key)}
 * />
 */
const BottomNavigation = forwardRef<HTMLElement, BottomNavigationProps>(
  function BottomNavigation(
    {
      items = [],
      activeKey,
      onChange,
      maxItems = items.length,
      linkComponent: LinkComponent = 'a',
      labels,
      className,
      ...rest
    },
    ref
  ) {
    const words = useWords('bottomNavigation', DEFAULT_LABELS, labels);
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const classes = ['superui-bottom-navigation', className].filter(Boolean).join(' ');

    /* "More" takes a place itself. */
    const hasMore = items.length > maxItems;
    const shown = hasMore ? items.slice(0, Math.max(0, maxItems - 1)) : items;
    const hidden = hasMore ? items.slice(shown.length) : [];
    const isActiveHidden = hidden.some((item) => item.key === activeKey);
    const hasHiddenBadge = hidden.some((item) => item.badge);

    const itemClass = (isActive: boolean) =>
      ['superui-bottom-navigation__item', isActive && 'superui-bottom-navigation__item--active']
        .filter(Boolean)
        .join(' ');

    const renderBadge = (badge: BottomNavItem['badge']) =>
      badge !== undefined &&
      badge !== false && (
        <>
          <VisuallyHidden>{`, ${badge === true ? words.isNew : badge}`}</VisuallyHidden>
          <span
            aria-hidden="true"
            className={`superui-bottom-navigation__badge${badge === true ? ' superui-bottom-navigation__badge--dot' : ''}`}
          >
            {badge !== true && badge}
          </span>
        </>
      );

    const renderItem = (item: BottomNavItem, isInSheet: boolean) => {
      const isActive = item.key === activeKey;
      const props = {
        className: isInSheet
          ? `superui-bottom-navigation__row${isActive ? ' superui-bottom-navigation__row--active' : ''}`
          : itemClass(isActive),
        'aria-current': isActive ? ('page' as const) : undefined,
        onClick: () => {
          setIsMoreOpen(false);
          onChange?.(item.key);
        },
        children: (
          <>
            <span className="superui-bottom-navigation__icon">
              {(isActive && item.activeIcon) || item.icon}
            </span>
            <span className="superui-bottom-navigation__label">{item.label}</span>
            {renderBadge(item.badge)}
          </>
        ),
      };
      return item.href === undefined ? (
        <button key={item.key} type="button" {...props} />
      ) : (
        <LinkComponent key={item.key} href={item.href} {...props} />
      );
    };

    return (
      <nav ref={ref} className={classes} aria-label={words.navigation} {...rest}>
        <div className="superui-bottom-navigation__list">
          {shown.map((item) => renderItem(item, false))}
          {hasMore && (
            <button
              type="button"
              className={itemClass(isActiveHidden)}
              aria-haspopup="dialog"
              aria-expanded={isMoreOpen}
              onClick={() => setIsMoreOpen(true)}
            >
              <span className="superui-bottom-navigation__icon">
                <MoreHorizIcon />
              </span>
              <span className="superui-bottom-navigation__label">{words.more}</span>
              {renderBadge(hasHiddenBadge)}
            </button>
          )}
        </div>
        {hasMore && (
          <Sheet
            isOpen={isMoreOpen}
            onClose={() => setIsMoreOpen(false)}
            title={words.more}
            closeOnSwipe
            labels={{ close: words.close }}
          >
            <ul className="superui-bottom-navigation__rows">
              {hidden.map((item) => (
                <li key={item.key}>{renderItem(item, true)}</li>
              ))}
            </ul>
          </Sheet>
        )}
      </nav>
    );
  }
);

export { BottomNavigation };
export type { BottomNavigationLabels } from './BottomNavigation.labels';
export { DEFAULT_LABELS as DEFAULT_BOTTOM_NAVIGATION_LABELS } from './BottomNavigation.labels';
export default BottomNavigation;
