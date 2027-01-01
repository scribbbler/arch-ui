import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { useWords } from '../Locale/useWords';
import { SIDE_NAVIGATION_WORDS } from './SideNavigation.labels';
import '../page-styles/pageStyles.css';
import './SideNavigation.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SideNavItem {
  /** Unique identifier for the navigation item. */
  itemId: string;
  /** Display title of the navigation item. */
  title: string;
  /**
   * Your own content, shown instead of the title. Keep the title: the collapsed look uses it.
   * It goes inside a link or a button, so it can't have links or buttons of its own.
   */
  content?: React.ReactNode;
  /** Optional icon rendered before the title. */
  icon?: React.ReactNode;
  /** Another icon for the current item, such as the filled one. A group uses it while it hides the current page. */
  activeIcon?: React.ReactNode;
  /** Optional URL. When provided, renders as an anchor instead of a button. */
  href?: string;
  /** Optional badge rendered on the right side of the item. */
  badge?: string | number;
  /** Whether the item is disabled. */
  disabled?: boolean;
  /** Optional nested sub-navigation items. */
  subNav?: SideNavItem[];
}

export interface SideNavigationProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  /** Array of navigation items. */
  items?: SideNavItem[];
  /** The itemId of the currently active navigation item. */
  activeItemId?: string;
  /** Callback fired when a navigation item is selected. */
  onChange?: (itemId: string) => void;
  /** When true, only show icons and hide labels. */
  collapsed?: boolean;
  /** The link of your router, for items with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** Content rendered above the nav list (e.g. avatar/user info). */
  header?: React.ReactNode;
  /** Content rendered below the nav list, pushed to the bottom (e.g. settings/theme toggle). */
  footer?: React.ReactNode;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Helper: check if an item or its children contain the active ID ─────── */

function containsActiveId(items: SideNavItem[], activeItemId: string): boolean {
  for (const item of items) {
    if (item.itemId === activeItemId) return true;
    if (item.subNav && containsActiveId(item.subNav, activeItemId)) return true;
  }
  return false;
}

/* ─── Internal item renderer ────────────────────────────────────────────────── */

interface SideNavItemRendererProps {
  item: SideNavItem;
  activeItemId?: string;
  onChange?: (itemId: string) => void;
  collapsed?: boolean;
  linkComponent: React.ElementType;
  depth: number;
}

function SideNavItemRenderer({ item, activeItemId, onChange, collapsed, linkComponent, depth }: SideNavItemRendererProps) {
  const hasSubNav = item.subNav && item.subNav.length > 0;
  const isActive = item.itemId === activeItemId;
  const isExpanded = hasSubNav && containsActiveId(item.subNav!, activeItemId || '');
  const [open, setOpen] = useState(isExpanded);
  /* Opens when its page becomes the current one, also when the app went there by itself. */
  const [lastActiveId, setLastActiveId] = useState(activeItemId);
  if (lastActiveId !== activeItemId) {
    setLastActiveId(activeItemId);
    if (isExpanded) setOpen(true);
  }
  /* While the page itself is out of sight, its group stands in for it. */
  const holdsCurrent = Boolean(isExpanded && (collapsed || !open));
  const looksActive = isActive || holdsCurrent;

  const handleClick = (e: React.MouseEvent) => {
    if (item.disabled) return;
    if (hasSubNav) {
      setOpen((prev) => !prev);
    }
    if (item.href) {
      onChange?.(item.itemId);
      return;
    }
    e.preventDefault();
    onChange?.(item.itemId);
  };

  const classes = [
    'superui-side-navigation__item',
    looksActive && 'superui-side-navigation__item--active',
    item.disabled && 'superui-side-navigation__item--disabled',
    depth > 0 && 'superui-side-navigation__item--nested',
    collapsed && 'superui-side-navigation__item--collapsed',
  ]
    .filter(Boolean)
    .join(' ');

  const icon = (looksActive && item.activeIcon) || item.icon;
  const content = (
    <>
      {icon && (
        <span className="superui-side-navigation__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      {!collapsed && <span className="superui-side-navigation__title">{item.content ?? item.title}</span>}
      {!collapsed && item.badge != null && (
        <span className="superui-side-navigation__badge">{item.badge}</span>
      )}
    </>
  );

  /* A disabled link goes nowhere, so the link of a router has no work there. */
  const Tag = item.href ? (item.disabled ? 'a' : linkComponent) : 'button';
  /* A disabled link has no href, so no click, key or menu can follow it. */
  const linkProps = item.disabled ? { role: 'link' } : { href: item.href };
  const tagProps = item.href ? linkProps : { type: 'button' as const };

  return (
    <li className="superui-side-navigation__item-wrapper">
      <Tag
        className={classes}
        style={{ '--superui-side-nav-level': depth } as React.CSSProperties}
        onClick={handleClick}
        /* 'true' means that the current page is in here, not that this is the page. */
        aria-current={isActive ? 'page' : holdsCurrent || undefined}
        aria-expanded={hasSubNav && !collapsed ? open : undefined}
        aria-disabled={item.disabled || undefined}
        title={collapsed ? item.title : undefined}
        {...tagProps}
      >
        {content}
      </Tag>
      {hasSubNav && open && !collapsed && (
        <ul className="superui-side-navigation__sub-list">
          {item.subNav!.map((subItem) => (
            <SideNavItemRenderer
              key={subItem.itemId}
              item={subItem}
              activeItemId={activeItemId}
              onChange={onChange}
              collapsed={collapsed}
              linkComponent={linkComponent}
              depth={depth + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

/** From this many items at the first level, the browser skips those out of view. */
const LONG_MENU = 50;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SideNavigation
 *
 * Vertical sidebar navigation with nested items, icons, badges, and active state.
 * Supports a collapsed mode that shows only icons.
 *
 * @example
 * <SideNavigation
 *   items={[
 *     { itemId: 'home', title: 'Home', icon: <HomeIcon /> },
 *     { itemId: 'settings', title: 'Settings', badge: 3, subNav: [
 *       { itemId: 'profile', title: 'Profile', href: '/profile' },
 *     ]},
 *   ]}
 *   activeItemId="home"
 *   onChange={(id) => console.log(id)}
 *   header={<UserAvatar />}
 *   footer={<ThemeToggle />}
 * />
 */
const SideNavigation = forwardRef<HTMLElement, SideNavigationProps>(
  function SideNavigation(
    { items = [], activeItemId, onChange, collapsed = false, linkComponent = 'a', header, footer, className, ...rest },
    ref
  ) {
    const words = useWords('sideNavigation', SIDE_NAVIGATION_WORDS);
    const classes = [
      'superui-side-navigation',
      collapsed && 'superui-side-navigation--collapsed',
      items.length >= LONG_MENU && 'superui-side-navigation--long',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    /* A long menu scrolls to the current page. */
    const listRef = useRef<HTMLUListElement>(null);
    useEffect(() => {
      const list = listRef.current;
      const current = list?.querySelector('[aria-current]');
      if (!list || !current) return;
      const item = current.getBoundingClientRect();
      const view = list.getBoundingClientRect();
      if (item.top < view.top || item.bottom > view.bottom) {
        list.scrollTop += item.top - view.top - (view.height - item.height) / 2;
      }
    }, [activeItemId, collapsed]);

    return (
      <nav ref={ref} className={classes} aria-label={words.navigation} {...rest}>
        {header && <div className="superui-side-navigation__header">{header}</div>}
        <ul ref={listRef} className="superui-side-navigation__list">
          {items.map((item) => (
            <SideNavItemRenderer
              key={item.itemId}
              item={item}
              activeItemId={activeItemId}
              onChange={onChange}
              collapsed={collapsed}
              linkComponent={linkComponent}
              depth={0}
            />
          ))}
        </ul>
        {footer && <div className="superui-side-navigation__footer">{footer}</div>}
      </nav>
    );
  }
);

export { SideNavigation };
export default SideNavigation;
