import React, { forwardRef, useEffect, useId, useRef, useState } from 'react';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { MenuIcon } from '@superuikit/icons/MenuIcon';
import { Avatar } from '../Avatar';
import { Drawer } from '../Drawer';
import type { MenuItem } from '../Menu';
import { MenuButton } from '../MenuButton';
import { useMenuPlace } from '../placement/useMenuPlace';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AppNavBarLabels } from './AppNavBar.labels';
import { NO_ROOM, useHasNoRoom } from './useHasNoRoom';
import '../page-styles/pageStyles.css';
import './AppNavBar.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface NavItem {
  /** Text label for the navigation item. */
  label: string;
  /** URL the navigation item links to. */
  href?: string;
  /** Whether this item represents the current page. */
  active?: boolean;
  /** Optional icon rendered before the label. */
  icon?: React.ReactNode;
  /** Another icon for the current item, such as the filled one. */
  activeIcon?: React.ReactNode;
  /** Your own content, shown instead of the label. It can't have links or buttons of its own. */
  content?: React.ReactNode;
  /** A second line. Only shown for links inside a group. */
  description?: React.ReactNode;
  /** Called when people press it. Without an `href`, the item is a button. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** The second level. The item is then a button that shows these links, and its `href` is not used. */
  items?: NavItem[];
}

export interface AppNavBarPerson {
  /** The person's full name. */
  name: string;
  /** A short second line, such as their team or their role. */
  description?: string;
  /** Address of their picture. Without it, people see initials. */
  src?: string;
  /** What is in their menu. See `Menu`. */
  items: MenuItem[];
  /** Called when people choose an item. */
  onItemSelect?: (item: MenuItem) => void;
}

export interface AppNavBarProps extends React.HTMLAttributes<HTMLElement> {
  /** Application title displayed in the navigation bar. */
  title?: string;
  /** Logo element rendered at the start of the navigation bar. */
  logo?: React.ReactNode;
  /** Array of navigation items. */
  items?: NavItem[];
  /** Content rendered at the end, typically user profile information. */
  userInfo?: React.ReactNode;
  /** The person who is signed in. Adds a menu at the end of the bar. Leave it out when nobody is. */
  person?: AppNavBarPerson;
  /**
   * When true, the items go into a menu behind a button at the start, on small screens and
   * wherever they don't fit in the bar. Otherwise the row of items scrolls sideways.
   * Defaults to false.
   */
  hasPhoneMenu?: boolean;
  /** The link of your router, for items with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** Words to translate or change. */
  labels?: Partial<AppNavBarLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── One link, button or group ──────────────────────────────────────────────── */

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(' ');

const hasActive = (items: NavItem[]): boolean =>
  items.some((item) => item.active || (item.items !== undefined && hasActive(item.items)));

interface NavLinkProps {
  item: NavItem;
  linkComponent: React.ElementType;
  /** In the panel of a group or in the phone menu, instead of in the bar. */
  isRow?: boolean;
  /** Called after a press, to close what the link is in. */
  onFollow?: () => void;
}

function NavLink({ item, linkComponent, isRow = false, onFollow }: NavLinkProps) {
  const block = isRow ? 'superui-app-nav-bar__row' : 'superui-app-nav-bar__item';
  const isButton = item.href === undefined && item.onClick !== undefined;
  const Tag = item.href === undefined ? (isButton ? 'button' : 'a') : linkComponent;
  const icon = (item.active && item.activeIcon) || item.icon;
  return (
    <Tag
      className={cx(block, item.active && `${block}--active`)}
      {...(isButton ? { type: 'button' } : { href: item.href })}
      aria-current={item.active ? 'page' : undefined}
      onClick={(event: React.MouseEvent<HTMLElement>) => {
        item.onClick?.(event);
        onFollow?.();
      }}
    >
      {icon && <span className="superui-app-nav-bar__item-icon">{icon}</span>}
      {isRow ? (
        <span className="superui-app-nav-bar__row-text">
          {item.content ?? item.label}
          {item.description && (
            <span className="superui-app-nav-bar__row-description">{item.description}</span>
          )}
        </span>
      ) : (
        (item.content ?? item.label)
      )}
    </Tag>
  );
}

interface NavPanelProps {
  id: string;
  labelledBy: string;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  children: React.ReactNode;
}

function NavPanel({ id, labelledBy, buttonRef, children }: NavPanelProps) {
  const panelRef = useRef<HTMLUListElement>(null);
  const place = useMenuPlace(buttonRef, panelRef, { side: 'below' });
  return (
    <ul ref={panelRef} id={id} className="superui-app-nav-bar__panel" style={place?.style} aria-labelledby={labelledBy}>
      {children}
    </ul>
  );
}

/** A button that shows links. Not an ARIA menu, so Tab goes through the links as it does elsewhere. */
function NavGroup({ item, items, linkComponent }: { item: NavItem; items: NavItem[]; linkComponent: React.ElementType }) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isActive = item.active || hasActive(items);
  const icon = (isActive && item.activeIcon) || item.icon;

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (event: Event) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('focusin', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('focusin', handleOutside);
    };
  }, [isOpen]);

  return (
    <li
      ref={rootRef}
      className="superui-app-nav-bar__item-wrapper"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !isOpen) return;
        /* Close only the links, not a dialog around the bar. */
        event.preventDefault();
        event.stopPropagation();
        buttonRef.current?.focus();
        setIsOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        id={`${id}-button`}
        type="button"
        className={cx('superui-app-nav-bar__item', isActive && 'superui-app-nav-bar__item--active', 'superui-app-nav-bar__item--group')}
        aria-expanded={isOpen}
        aria-controls={isOpen ? `${id}-panel` : undefined}
        aria-current={isActive ? 'true' : undefined}
        onClick={(event) => {
          item.onClick?.(event);
          setIsOpen(!isOpen);
        }}
      >
        {icon && <span className="superui-app-nav-bar__item-icon">{icon}</span>}
        {item.content ?? item.label}
        <KeyboardArrowDownIcon className="superui-app-nav-bar__arrow" />
      </button>
      {isOpen && (
        <NavPanel id={`${id}-panel`} labelledBy={`${id}-button`} buttonRef={buttonRef}>
          {items.map((child, index) => (
            <li key={index}>
              <NavLink item={child} linkComponent={linkComponent} isRow onFollow={() => setIsOpen(false)} />
            </li>
          ))}
        </NavPanel>
      )}
    </li>
  );
}

/** All links under each other, with the names of the groups as headings. */
function NavRows({ items, linkComponent, onFollow }: { items: NavItem[]; linkComponent: React.ElementType; onFollow: () => void }) {
  const id = useId();
  return (
    <ul className="superui-app-nav-bar__rows">
      {items.map((item, index) => (
        <li key={index}>
          {item.items ? (
            <>
              <span id={`${id}-${index}`} className="superui-app-nav-bar__rows-title">
                {item.content ?? item.label}
              </span>
              <ul className="superui-app-nav-bar__rows" aria-labelledby={`${id}-${index}`}>
                {item.items.map((child, childIndex) => (
                  <li key={childIndex}>
                    <NavLink item={child} linkComponent={linkComponent} isRow onFollow={onFollow} />
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <NavLink item={item} linkComponent={linkComponent} isRow onFollow={onFollow} />
          )}
        </li>
      ))}
    </ul>
  );
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AppNavBar
 *
 * Top-level application navigation bar with logo, menu items, and user profile area.
 * An item with `items` shows a second level. `hasPhoneMenu` moves the items into a menu where
 * they don't fit, and `person` adds the menu of the person who is signed in.
 *
 * @example
 * <AppNavBar
 *   title="My App"
 *   items={[{ label: 'Home', href: '/', active: true }]}
 *   userInfo={<span>John</span>}
 * />
 */
const AppNavBar = forwardRef<HTMLElement, AppNavBarProps>(function AppNavBar(
  {
    title,
    logo,
    items = [],
    userInfo,
    person,
    hasPhoneMenu = false,
    linkComponent = 'a',
    labels,
    className,
    ...rest
  },
  ref
) {
  const words = useWords('appNavBar', DEFAULT_LABELS, labels);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const hasMenu = hasPhoneMenu && items.length > 0;
  const hasNoRoom = useHasNoRoom(listRef, hasMenu);

  /* The stylesheet hides the button when there is room, for instance after a turn of the tablet.
     The menu then closes, because the items are back in the bar. */
  useEffect(() => {
    const check = () => {
      const button = menuButtonRef.current;
      if (button && getComputedStyle(button).display === 'none') setIsMenuOpen(false);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [hasNoRoom]);

  return (
    <nav
      ref={ref}
      className={cx('superui-app-nav-bar', hasMenu && 'superui-app-nav-bar--phone-menu', hasNoRoom && NO_ROOM, className)}
      aria-label={words.navigation}
      {...rest}
    >
      {hasMenu && (
        <button
          ref={menuButtonRef}
          type="button"
          className="superui-app-nav-bar__side-menu-btn"
          aria-label={words.menu}
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(true)}
        >
          <MenuIcon />
        </button>
      )}
      <div className="superui-app-nav-bar__start">
        {logo && <span className="superui-app-nav-bar__logo">{logo}</span>}
        {title && <span className="superui-app-nav-bar__title">{title}</span>}
      </div>

      <ul ref={listRef} className="superui-app-nav-bar__items">
        {items.map((item, index) =>
          item.items ? (
            <NavGroup key={index} item={item} items={item.items} linkComponent={linkComponent} />
          ) : (
            <li key={index} className="superui-app-nav-bar__item-wrapper">
              <NavLink item={item} linkComponent={linkComponent} />
            </li>
          )
        )}
      </ul>

      {(userInfo || person) && (
        <div className="superui-app-nav-bar__end">
          {userInfo}
          {person && (
            <MenuButton
              className="superui-app-nav-bar__person"
              kind="tertiary"
              size="small"
              align="end"
              items={person.items}
              onItemSelect={person.onItemSelect}
              aria-label={[words.person(person.name), person.description].filter(Boolean).join(', ')}
              startEnhancer={<Avatar name={person.name} src={person.src} size="small" />}
            >
              <span className="superui-app-nav-bar__person-name">
                {person.name}
                {person.description && (
                  <span className="superui-app-nav-bar__person-description">{person.description}</span>
                )}
              </span>
            </MenuButton>
          )}
        </div>
      )}

      {hasMenu && (
        <Drawer
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          position="start"
          title={title ?? words.menu}
          labels={{ close: words.close }}
        >
          <nav aria-label={words.menu}>
            <NavRows items={items} linkComponent={linkComponent} onFollow={() => setIsMenuOpen(false)} />
          </nav>
        </Drawer>
      )}
    </nav>
  );
});

export { AppNavBar };
export type { AppNavBarLabels } from './AppNavBar.labels';
export { DEFAULT_LABELS as DEFAULT_APP_NAV_BAR_LABELS } from './AppNavBar.labels';
export default AppNavBar;
