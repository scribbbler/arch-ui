import React, { forwardRef, useLayoutEffect, useRef, useState } from 'react';
import './Menu.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface MenuItem {
  /** Display label for the menu item. */
  label: string;
  /** Optional icon rendered before the label. */
  icon?: React.ReactNode;
  /** Whether the item is disabled. */
  disabled?: boolean;
  /** When true, renders a visual divider instead of a clickable item. */
  divider?: boolean;
}

export interface MenuProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Array of menu items. Items with divider=true render as separators. */
  items?: MenuItem[];
  /** Callback fired when a non-disabled menu item is selected. */
  onItemSelect?: (item: MenuItem) => void;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const isEnabled = (item?: MenuItem) => item !== undefined && !item.divider && !item.disabled;

/** Gives each item a key from its label, numbered so that repeated labels stay unique. */
function getItemKeys(items: MenuItem[]): string[] {
  const counts = new Map<string, number>();
  return items.map(({ label, divider }) => {
    const name = divider ? 'divider' : `item-${label}`;
    const count = counts.get(name) ?? 0;
    counts.set(name, count + 1);
    return `${name}-${count}`;
  });
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Menu
 *
 * Dropdown menu with items and dividers. Tab moves to one item, then the
 * up and down arrow keys, Home and End move between items.
 *
 * @example
 * <Menu
 *   items={[
 *     { label: 'Edit', icon: <EditIcon /> },
 *     { label: '', divider: true },
 *     { label: 'Delete', disabled: true },
 *   ]}
 *   onItemSelect={(item) => console.log(item.label)}
 * />
 */
const Menu = forwardRef<HTMLUListElement, MenuProps>(
  function Menu({ items = [], onItemSelect, className, ...rest }, ref) {
    const classes = ['superui-menu', className].filter(Boolean).join(' ');

    const keys = getItemKeys(items);

    /* Only one item is a tab stop: the last one focused, or else the first enabled one. */
    const [lastFocused, setLastFocused] = useState({ key: '', index: -1 });
    const focusedIndex = keys.indexOf(lastFocused.key);
    const tabStop = isEnabled(items[focusedIndex]) ? focusedIndex : items.findIndex(isEnabled);

    /* If the focused item is removed or renamed, focus goes to the item now in its
       place, or else the closest enabled one, instead of to the top of the page. */
    const hasFocusRef = useRef(false);
    const replacementRef = useRef<HTMLLIElement>(null);
    const after = items.findIndex((item, index) => index >= lastFocused.index && isEnabled(item));
    const replacement = after === -1 ? items.map(isEnabled).lastIndexOf(true) : after;

    useLayoutEffect(() => {
      if (hasFocusRef.current && focusedIndex === -1 && document.activeElement === document.body) {
        replacementRef.current?.focus();
      }
    }, [focusedIndex]);

    const moveFocus = (event: React.KeyboardEvent<HTMLLIElement>) => {
      /* The focused item stays in the list if it has become disabled, as a starting point. */
      const menuItems = Array.from(
        event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
      ).filter(
        (item) => item === event.currentTarget || item.getAttribute('aria-disabled') !== 'true'
      );
      const current = menuItems.indexOf(event.currentTarget);
      const targets: Record<string, number> = {
        ArrowDown: (current + 1) % menuItems.length,
        ArrowUp: (current - 1 + menuItems.length) % menuItems.length,
        Home: 0,
        End: menuItems.length - 1,
      };
      if (current === -1 || !(event.key in targets)) return;
      event.preventDefault();
      menuItems[targets[event.key]].focus();
    };

    return (
      <ul ref={ref} className={classes} role="menu" {...rest}>
        {items.map((item, index) => {
          if (item.divider) {
            return (
              <li
                key={keys[index]}
                className="superui-menu__divider"
                role="separator"
              />
            );
          }

          const handleClick = () => {
            if (!item.disabled) {
              onItemSelect?.(item);
            }
          };

          const handleKeyDown = (event: React.KeyboardEvent<HTMLLIElement>) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              handleClick();
            } else {
              moveFocus(event);
            }
          };

          return (
            <li
              key={keys[index]}
              ref={index === replacement ? replacementRef : undefined}
              className={[
                'superui-menu__item',
                item.disabled && 'superui-menu__item--disabled',
              ]
                .filter(Boolean)
                .join(' ')}
              role="menuitem"
              tabIndex={index === tabStop ? 0 : -1}
              aria-disabled={item.disabled || undefined}
              onClick={handleClick}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                hasFocusRef.current = true;
                setLastFocused({ key: keys[index], index });
              }}
              onBlur={() => {
                hasFocusRef.current = false;
              }}
            >
              {item.icon && <span className="superui-menu__item-icon">{item.icon}</span>}
              <span className="superui-menu__item-label">{item.label}</span>
            </li>
          );
        })}
      </ul>
    );
  }
);

export { Menu };
export default Menu;
