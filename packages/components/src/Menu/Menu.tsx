import React, { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { readTime } from '../motion/readTime';
import { useMenuPlace } from '../placement/useMenuPlace';
import { DEFAULT_MENU_LABELS, type MenuLabels } from './Menu.labels';
import {
  closesMenu,
  flatten,
  getEntries,
  hasSubmenu,
  isCheckable,
  isEnabled,
  type MenuEntry,
  type MenuItem,
} from './menuItems';
import './Menu.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface MenuProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Array of menu items. Items with divider=true render as separators. */
  items?: MenuItem[];
  /** Callback fired when a non-disabled menu item is selected, also in a submenu. */
  onItemSelect?: (item: MenuItem) => void;
  /** Words to translate or change. */
  labels?: Partial<MenuLabels>;
  /** Additional CSS class names. */
  className?: string;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const cx = (...names: Array<string | false | undefined>) => names.filter(Boolean).join(' ');

const getRole = ({ type }: MenuItem) =>
  type === 'checkbox' ? 'menuitemcheckbox' : type === 'radio' ? 'menuitemradio' : 'menuitem';

/** The items of one menu on the page, without those of its submenus. */
const findItems = (menu: Element | null) =>
  Array.from(menu?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []).filter(
    (item) => item.closest('[role="menu"]') === menu
  );

const isOff = (item: Element) => item.getAttribute('aria-disabled') === 'true';

/** How long typed letters count as one word, in milliseconds. */
const TYPING_TIME = 500;

/** Finds the next item that starts with what people type. One letter again and again goes through its items. */
function useTypeToJump() {
  const typed = useRef({ text: '', time: 0 });
  return (event: React.KeyboardEvent, items: HTMLElement[], current: number): HTMLElement | undefined => {
    const { key } = event;
    if (key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return undefined;
    const isNew = event.timeStamp - typed.current.time > TYPING_TIME;
    /* A space only counts inside a word. Alone, it chooses the item. */
    if (key === ' ' && (isNew || !typed.current.text)) return undefined;
    const text = (isNew ? '' : typed.current.text) + key.toLocaleLowerCase();
    typed.current = { text, time: event.timeStamp };
    const isRepeat = Array.from(text).every((letter) => letter === text[0]);
    const wanted = isRepeat ? text[0] : text;
    const start = current + (isRepeat ? 1 : 0);
    return [...items.slice(start), ...items.slice(0, start)].find((item) => {
      const label = item.querySelector('.superui-menu__item-label') ?? item;
      return !isOff(item) && label.textContent?.trim().toLocaleLowerCase().startsWith(wanted);
    });
  };
}

/* ─── One list of items ──────────────────────────────────────────────────────── */

interface MenuListProps extends React.HTMLAttributes<HTMLUListElement> {
  items: MenuItem[];
  labels: Partial<MenuLabels>;
  onChoose: (item: MenuItem) => void;
  /** Closes this submenu, and goes back to its item. */
  onLeave?: () => void;
  /** The heading and the back item that a submenu has when it takes the place of its menu. */
  title?: string;
}

const MenuList = forwardRef<HTMLUListElement, MenuListProps>(function MenuList(
  { items, labels, onChoose, onLeave, title, className, onBlur, ...rest },
  ref
) {
  const baseId = useId();
  const listRef = useRef<HTMLUListElement | null>(null);
  const setRef = useCallback(
    (node: HTMLUListElement | null) => {
      listRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  const entries = getEntries(items);
  const options = flatten(entries);
  const hasMarks = options.some(({ item }) => isCheckable(item));
  const jump = useTypeToJump();

  /* ── Submenu ── */

  const [open, setOpen] = useState<{ key: string; takesFocus: boolean } | null>(null);
  const [isCovered, setCovered] = useState(false);
  const [backTo, setBackTo] = useState<string | null>(null);
  const openEntry = options.find(({ key, item }) => key === open?.key && hasSubmenu(item) && !item.disabled);

  const closeSubmenu = useCallback((key?: string) => {
    setOpen(null);
    setCovered(false);
    if (key) setBackTo(key);
  }, []);

  /* After the menu shows again, because focus can't go to something hidden. */
  useLayoutEffect(() => {
    if (!backTo) return;
    findItems(listRef.current).find((item) => item.dataset.key === backTo)?.focus();
    setBackTo(null);
  }, [backTo]);

  /* The mouse opens and closes submenus after a moment, so it can cut a corner on the way. */
  const hoverTimer = useRef(0);
  const stopHover = () => window.clearTimeout(hoverTimer.current);
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  const handleHover = (event: React.MouseEvent<HTMLElement>, { key, item }: MenuEntry) => {
    stopHover();
    const target = event.currentTarget;
    const opens = hasSubmenu(item) && !item.disabled;
    if (open ? open.key === key : !opens) return;
    hoverTimer.current = window.setTimeout(() => {
      /* Focus in the submenu that closes must not get lost. */
      const menu = target.closest('[role="menu"]');
      const focused = document.activeElement;
      const hadFocus = menu?.contains(focused) && focused?.closest('[role="menu"]') !== menu;
      setCovered(false);
      setOpen(opens ? { key, takesFocus: false } : null);
      if (hadFocus) target.focus();
    }, readTime(target, '--motion-semantic-delay-short'));
  };

  /* ── Focus ── */

  /* Only one item is a tab stop: the last one focused, or else the first enabled one. */
  const [lastFocused, setLastFocused] = useState({ key: '', index: -1 });
  const focusedIndex = options.findIndex(({ key }) => key === lastFocused.key);
  const tabStop = isEnabled(options[focusedIndex]?.item)
    ? focusedIndex
    : options.findIndex(({ item }) => isEnabled(item));

  /* If the focused item is removed or renamed, focus goes to the item now in its
     place, or else the closest enabled one, instead of to the top of the page. */
  const hasFocusRef = useRef(false);
  const replacementRef = useRef<HTMLElement | null>(null);
  const after = options.findIndex(({ item }, index) => index >= lastFocused.index && isEnabled(item));
  const replacement = after === -1 ? options.map(({ item }) => isEnabled(item)).lastIndexOf(true) : after;

  useLayoutEffect(() => {
    if (hasFocusRef.current && focusedIndex === -1 && document.activeElement === document.body) {
      replacementRef.current?.focus();
    }
  }, [focusedIndex]);

  /* ── Keys ── */

  const moveFocus = (event: React.KeyboardEvent<HTMLElement>) => {
    /* The focused item stays in the list if it has become disabled, as a starting point. */
    const found = findItems(listRef.current).filter((item) => item === event.currentTarget || !isOff(item));
    const current = found.indexOf(event.currentTarget);
    const targets: Record<string, number> = {
      ArrowDown: (current + 1) % found.length,
      ArrowUp: (current - 1 + found.length) % found.length,
      Home: 0,
      End: found.length - 1,
    };
    const target = event.key in targets ? found[targets[event.key]] : jump(event, found, current);
    if (!target) return false;
    event.preventDefault();
    target.focus();
    return true;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>, choose: () => void, opensSubmenu: boolean) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const [onward, backward] = isRtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    /* First, because a space can be part of what people type. */
    if (moveFocus(event)) return;
    if (event.key === 'Enter' || event.key === ' ' || (opensSubmenu && event.key === onward)) {
      event.preventDefault();
      choose();
    } else if (onLeave && (event.key === backward || event.key === 'Escape')) {
      /* Close only the submenu, not something around it. */
      event.preventDefault();
      event.stopPropagation();
      onLeave();
    }
  };

  /* ── Render ── */

  const renderItem = (entry: MenuEntry) => {
    const { item, key } = entry;
    const index = options.indexOf(entry);
    const id = `${baseId}-${index}`;
    const opensSubmenu = hasSubmenu(item);
    const isOpen = openEntry === entry;
    const isMarked = isCheckable(item);
    const extras = [item.description && 'description', item.detail && 'detail', item.badge && 'badge'].filter(Boolean);

    const choose = () => {
      if (item.disabled) return;
      stopHover();
      if (opensSubmenu) {
        setOpen({ key, takesFocus: true });
        return;
      }
      onChoose(item);
    };

    const content = (
      <>
        {hasMarks && (
          <span className="superui-menu__item-mark">{isMarked && item.checked && <CheckIcon />}</span>
        )}
        {item.icon && <span className="superui-menu__item-icon">{item.icon}</span>}
        {item.description ? (
          <span className="superui-menu__item-text">
            <span className="superui-menu__item-label" id={`${id}-label`}>{item.label}</span>
            <span className="superui-menu__item-description" id={`${id}-description`}>{item.description}</span>
          </span>
        ) : (
          <span className="superui-menu__item-label" id={extras.length || opensSubmenu ? `${id}-label` : undefined}>
            {item.label}
          </span>
        )}
        {item.detail && <span className="superui-menu__item-detail" id={`${id}-detail`}>{item.detail}</span>}
        {item.badge && <span className="superui-menu__item-badge" id={`${id}-badge`}>{item.badge}</span>}
        {opensSubmenu && <ChevronRightIcon className="superui-menu__item-chevron" />}
      </>
    );

    const props = {
      ref: (node: HTMLElement | null) => {
        if (index === replacement && node) replacementRef.current = node;
      },
      className: cx(
        'superui-menu__item',
        item.disabled && 'superui-menu__item--disabled',
        item.danger && 'superui-menu__item--danger',
        isOpen && 'superui-menu__item--open'
      ),
      role: getRole(item),
      'data-key': key,
      tabIndex: index === tabStop ? 0 : -1,
      'aria-disabled': item.disabled || undefined,
      'aria-checked': isMarked ? !!item.checked : undefined,
      'aria-haspopup': opensSubmenu ? ('menu' as const) : undefined,
      'aria-expanded': opensSubmenu ? isOpen : undefined,
      'aria-labelledby': extras.length ? `${id}-label` : undefined,
      'aria-describedby': extras.map((name) => `${id}-${name}`).join(' ') || undefined,
      onClick: choose,
      onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => handleKeyDown(event, choose, opensSubmenu),
      onMouseEnter: (event: React.MouseEvent<HTMLElement>) => handleHover(event, entry),
      onFocus: () => {
        hasFocusRef.current = true;
        setLastFocused({ key, index });
      },
      onBlur: () => {
        hasFocusRef.current = false;
      },
    };

    if (!opensSubmenu) return <li key={key} {...props}>{content}</li>;
    return (
      /* The submenu is next to its item and not in it, or its words would be part of the item's name. */
      <li key={key} role="none">
        <div {...props}>{content}</div>
        {isOpen && (
          <Submenu
            items={item.items ?? []}
            labels={{ empty: DEFAULT_MENU_LABELS.empty, ...labels }}
            title={item.label}
            labelledBy={`${id}-label`}
            takesFocus={open?.takesFocus ?? false}
            onCover={setCovered}
            onMouseEnter={stopHover}
            onLeave={() => closeSubmenu(key)}
            onChoose={(chosen) => {
              if (closesMenu(chosen)) closeSubmenu(key);
              onChoose(chosen);
            }}
          />
        )}
      </li>
    );
  };

  const renderEntry = (entry: MenuEntry): React.ReactNode => {
    const { item, key } = entry;
    if (item.divider) return <li key={key} className="superui-menu__divider" role="separator" />;
    if (!entry.entries) return renderItem(entry);
    /* An id can't have spaces. */
    const headingId = `${baseId}-${encodeURIComponent(key)}`;
    return (
      <li key={key} role="none">
        <span className="superui-menu__group-header" id={headingId} role="presentation">{item.label}</span>
        <ul className="superui-menu__group" role="group" aria-labelledby={headingId}>
          {entry.entries.map(renderEntry)}
        </ul>
      </li>
    );
  };

  return (
    <ul
      ref={setRef}
      className={cx('superui-menu', isCovered && openEntry && 'superui-menu--covered', className)}
      role="menu"
      onBlur={(event) => {
        onBlur?.(event);
        const { relatedTarget, currentTarget } = event;
        if (open && relatedTarget && !currentTarget.contains(relatedTarget as Node)) closeSubmenu();
      }}
      {...rest}
    >
      {title && (
        <>
          <li
            className="superui-menu__item superui-menu__item--back"
            role="menuitem"
            tabIndex={-1}
            onClick={onLeave}
            onKeyDown={(event) => handleKeyDown(event, () => onLeave?.(), false)}
          >
            <span className="superui-menu__item-icon"><ChevronLeftIcon className="superui-menu__item-chevron" /></span>
            <span className="superui-menu__item-label">{labels.back ?? DEFAULT_MENU_LABELS.back}</span>
          </li>
          <li className="superui-menu__group-header" role="presentation">{title}</li>
        </>
      )}
      {entries.map(renderEntry)}
      {options.length === 0 && labels.empty && (
        <li
          className="superui-menu__empty"
          role="menuitem"
          aria-disabled="true"
          tabIndex={-1}
          onKeyDown={(event) => handleKeyDown(event, () => undefined, false)}
        >
          {labels.empty}
        </li>
      )}
    </ul>
  );
});

/* ─── Submenu ────────────────────────────────────────────────────────────────── */

interface SubmenuProps {
  items: MenuItem[];
  labels: Partial<MenuLabels>;
  title: string;
  labelledBy: string;
  takesFocus: boolean;
  /** Told whether the submenu lies over its menu. */
  onCover: (isOver: boolean) => void;
  onLeave: () => void;
  onChoose: (item: MenuItem) => void;
  onMouseEnter: () => void;
}

function Submenu({ takesFocus, onCover, title, labelledBy, ...rest }: SubmenuProps) {
  const panelRef = useRef<HTMLUListElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const setPanelRef = useCallback((node: HTMLUListElement | null) => {
    panelRef.current = node;
    triggerRef.current = (node?.previousElementSibling as HTMLElement | null) ?? null;
  }, []);
  const place = useMenuPlace(triggerRef, panelRef, { side: 'beside' });
  const isOver = place?.isOver ?? false;
  const isPlaced = place !== null;

  useLayoutEffect(() => {
    onCover(isOver);
  }, [onCover, isOver]);

  /* A submenu over its menu hides the item that had focus, so focus always goes to it. */
  useLayoutEffect(() => {
    if (!isPlaced || !(takesFocus || isOver)) return;
    const items = findItems(panelRef.current);
    (items.find((item) => !isOff(item)) ?? items[0])?.focus();
  }, [isPlaced, takesFocus, isOver]);

  return (
    <MenuList
      ref={setPanelRef}
      className="superui-menu--floating"
      style={place?.style}
      aria-labelledby={labelledBy}
      title={isOver ? title : undefined}
      {...rest}
    />
  );
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * Menu
 *
 * A list of actions, with submenus, groups, and items to turn on or choose. Tab moves to
 * one item. Then the arrow keys, Home, End and typing move between items. `MenuButton`
 * opens one from a button.
 *
 * @example
 * <Menu
 *   items={[
 *     { label: 'Edit', icon: <EditIcon /> },
 *     { label: 'Move to', items: [{ label: 'Drafts' }, { label: 'Archive' }] },
 *     { label: '', divider: true },
 *     { label: 'Delete', danger: true },
 *   ]}
 *   onItemSelect={(item) => console.log(item.label)}
 * />
 */
const Menu = forwardRef<HTMLUListElement, MenuProps>(function Menu(
  { items = [], onItemSelect, labels = {}, ...rest },
  ref
) {
  return (
    <MenuList
      ref={ref}
      items={items}
      labels={labels}
      onChoose={(item) => {
        item.onSelect?.();
        onItemSelect?.(item);
      }}
      {...rest}
    />
  );
});

export { Menu };
export default Menu;
