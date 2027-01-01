import React, { forwardRef, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { DragIndicatorIcon } from '@superuikit/icons/DragIndicatorIcon';
import { OpenInNewIcon } from '@superuikit/icons/OpenInNewIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { useAnnouncer } from '../announcer';
import { OutsideFormControl } from '../FormControl';
import { Input } from '../Input';
import { readTime } from '../motion/readTime';
import { useMenuPlace } from '../placement/useMenuPlace';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_MENU_LABELS, type MenuLabels } from './Menu.labels';
import {
  closesMenu,
  flatten,
  getEntries,
  hasSubmenu,
  isCheckable,
  isEnabled,
  isLink,
  isSwitch,
  searchItems,
  type MenuEntry,
  type MenuItem,
} from './menuItems';
import { useReorder } from './useReorder';
import '../page-styles/pageStyles.css';
import './Menu.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type MenuDensity = 'default' | 'compact';

export interface MenuProps extends React.HTMLAttributes<HTMLUListElement> {
  /** Array of menu items. Items with divider=true render as separators. */
  items?: MenuItem[];
  /** Callback fired when a non-disabled menu item is selected, also in a submenu. */
  onItemSelect?: (item: MenuItem) => void;
  /**
   * Shows a search field above the items, for a long menu. The `ref`, `className` and `id` then go
   * to the box around both. Defaults to false.
   */
  searchable?: boolean;
  /** How much room the items take. 'compact' suits long menus on a computer. Defaults to 'default'. */
  density?: MenuDensity;
  /**
   * Lets people put the items in their own order. Called with all items in the new order. Items in
   * groups and submenus, and dividers, stay where they are.
   */
  onReorder?: (items: MenuItem[]) => void;
  /** The link of your router, for items with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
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

/** With one of these, the browser opens a link in a new tab or window, or saves it. */
const hasModifier = (event: React.MouseEvent | React.KeyboardEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

/** A key that writes something. A space alone chooses an item. */
const isLetter = (event: React.KeyboardEvent) =>
  event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey;

/** The number of results waits for a pause, so that it doesn't talk over the letters. */
const SAID_AFTER = 800;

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
  /** Goes to the search field above this menu. */
  toSearch?: () => void;
  density?: MenuDensity;
  onReorder?: (items: MenuItem[]) => void;
  linkComponent?: React.ElementType;
  /** The heading and the back item that a submenu has when it takes the place of its menu. */
  title?: string;
}

const MenuList = forwardRef<HTMLUListElement, MenuListProps>(function MenuList(
  {
    items,
    labels,
    onChoose,
    onLeave,
    toSearch,
    density = 'default',
    onReorder,
    linkComponent: LinkTag = 'a',
    title,
    className,
    onBlur,
    ...rest
  },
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
  const hasMarks = options.some(({ item }) => isCheckable(item) && !isSwitch(item));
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

  const focusAfterMove = useCallback((key: string) => {
    /* Someone may have moved on already. */
    const active = document.activeElement;
    if (active === document.body || listRef.current?.contains(active)) setBackTo(key);
  }, []);
  const text = useWords('menu', DEFAULT_MENU_LABELS, labels);
  const reorder = useReorder({
    items,
    entries,
    labels: text,
    onReorder,
    find: (key) => findItems(listRef.current).find((item) => item.dataset.key === key),
    focus: focusAfterMove,
  });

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
    if (toSearch && (isLetter(event) || (event.key === 'ArrowUp' && current === 0))) {
      /* The browser writes the letter in the search field. */
      if (!isLetter(event)) event.preventDefault();
      toSearch();
      return true;
    }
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
    if (reorder.handleKeyDown(event, event.currentTarget.dataset.key ?? '')) return;
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const [onward, backward] = isRtl ? ['ArrowLeft', 'ArrowRight'] : ['ArrowRight', 'ArrowLeft'];
    /* First, because a space can be part of what people type. */
    if (moveFocus(event)) return;
    if (event.key === 'Enter' && event.currentTarget.hasAttribute('href')) return; /* The browser sends a click. */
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
    const isRealLink = isLink(item);
    const opensTab = isRealLink && item.target === '_blank';
    const extras = [
      item.description && 'description',
      item.detail && 'detail',
      item.badge && 'badge',
      opensTab && 'tab',
    ].filter(Boolean);

    const isMovable = reorder.isMovable(key);
    const edge = reorder.getEdge(key);

    const choose = () => {
      if (reorder.place(key) || item.disabled) return;
      stopHover();
      if (opensSubmenu) {
        setOpen({ key, takesFocus: true });
        return;
      }
      onChoose(item);
    };

    const content = (
      <>
        {isMovable && (
          <span className="superui-menu__item-handle" aria-hidden="true" {...reorder.handleProps(key)}>
            <DragIndicatorIcon />
          </span>
        )}
        {hasMarks && (
          <span className="superui-menu__item-mark">
            {isMarked && !isSwitch(item) && item.checked && <CheckIcon />}
          </span>
        )}
        {(item.picture ?? item.icon) && (
          <span className="superui-menu__item-icon" aria-hidden={item.picture ? true : undefined}>
            {item.picture ?? item.icon}
          </span>
        )}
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
        {opensTab && (
          <span className="superui-menu__item-badge" id={`${id}-tab`}>
            <OpenInNewIcon className="superui-menu__item-tab" />
            <VisuallyHidden>{text.newTab}</VisuallyHidden>
          </span>
        )}
        {isSwitch(item) && (
          <span className={cx('superui-menu__item-switch', item.checked && 'superui-menu__item-switch--on')}>
            <span className="superui-menu__item-switch-thumb" />
          </span>
        )}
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
        Boolean(item.picture) && 'superui-menu__item--person',
        isOpen && 'superui-menu__item--open',
        reorder.isHeld(key) && 'superui-menu__item--held',
        edge && `superui-menu__item--drop-${edge}`
      ),
      role: getRole(item),
      'data-key': key,
      'data-picked': reorder.isPicked(key) ? '' : undefined,
      'aria-keyshortcuts': isMovable ? 'Alt+ArrowUp Alt+ArrowDown' : undefined,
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

    if (isRealLink) {
      /* A disabled link has no href, so nothing can follow it. */
      const Tag = item.disabled ? 'a' : LinkTag;
      const link = item.disabled ? {} : { href: item.href, target: item.target };
      return (
        <li key={key} className="superui-menu__row" role="none">
          <Tag
            {...props}
            {...link}
            /* The browser would drag the address. */
            draggable={isMovable ? false : undefined}
            onClick={(event: React.MouseEvent) => {
              if (reorder.place(key)) {
                event.preventDefault();
                return;
              }
              /* People open it in a new tab: nothing is chosen here, so the menu stays as it is. */
              if (!item.disabled && hasModifier(event)) return;
              choose();
            }}
            onKeyDown={(event: React.KeyboardEvent<HTMLElement>) =>
              handleKeyDown(event, () => event.currentTarget.click(), false)
            }
          >
            {content}
          </Tag>
        </li>
      );
    }
    if (!opensSubmenu) return <li key={key} {...props}>{content}</li>;
    return (
      /* The submenu is next to its item and not in it, or its words would be part of the item's name. */
      <li key={key} className="superui-menu__row" role="none">
        <div {...props}>{content}</div>
        {isOpen && (
          <Submenu
            items={item.items ?? []}
            labels={{ empty: text.empty, ...labels }}
            density={density}
            linkComponent={LinkTag}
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
      <li key={key} className="superui-menu__row" role="none">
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
      className={cx('superui-menu', density === 'compact' && 'superui-menu--compact', isCovered && openEntry && 'superui-menu--covered', className)}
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
            <span className="superui-menu__item-label">{text.back}</span>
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
  density: MenuDensity;
  linkComponent: React.ElementType;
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

/* ─── Search ─────────────────────────────────────────────────────────────────── */

const countItems = (items: MenuItem[]): number =>
  items.reduce((sum, item) => sum + (item.type === 'group' ? countItems(item.items ?? []) : 1), 0);

/**
 * A search field and a menu in one box. The field is next to the menu and not in it, because a
 * menu can only hold menu items. See decisions/0047-put-links-and-search-in-menus.md.
 */
const SearchableMenu = forwardRef<HTMLUListElement, MenuListProps>(function SearchableMenu(
  {
    items,
    labels,
    onChoose,
    density,
    onReorder,
    linkComponent,
    className,
    onKeyDown,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...rest
  },
  ref
) {
  const text = useWords('menu', DEFAULT_MENU_LABELS, labels);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const [search, setSearch] = useState('');
  const found = searchItems(items, search);
  const names = { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy };

  const announce = useAnnouncer();
  const count = countItems(found);
  const message = !search.trim() ? '' : count ? text.results(count) : text.noResults;
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(() => announce(message), SAID_AFTER);
    return () => clearTimeout(timer);
  }, [message, search, announce]);

  const handleSearchKeyDown = (event: React.KeyboardEvent) => {
    /* While someone composes a character, the keys belong to that. */
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && search) {
      event.preventDefault();
      event.stopPropagation();
      setSearch('');
    } else if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
      event.preventDefault();
      const all = findItems(listRef.current);
      const enabled = all.filter((item) => !isOff(item));
      (enabled.at(event.key === 'ArrowUp' ? -1 : 0) ?? all[0])?.focus();
    }
  };

  return (
    /* The public ref type says ul. Without a search field it is one. */
    <div
      ref={ref as unknown as React.Ref<HTMLDivElement>}
      role="group"
      className={cx('superui-menu-search', className)}
      onKeyDown={onKeyDown as unknown as React.KeyboardEventHandler<HTMLDivElement>}
      {...names}
      {...(rest as React.HTMLAttributes<HTMLElement>)}
    >
      <div className="superui-menu-search__field">
        <OutsideFormControl>
          <Input
            ref={inputRef}
            type="text"
            role="searchbox"
            size="small"
            id={`${id}-search`}
            leftElement={<SearchIcon />}
            aria-label={text.search}
            placeholder={text.search}
            aria-controls={`${id}-menu`}
            autoComplete="off"
            enterKeyHint="search"
            clearable
            labels={{ clear: text.clearSearch }}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
        </OutsideFormControl>
      </div>
      <MenuList
        ref={listRef}
        id={`${id}-menu`}
        items={found}
        labels={{ ...labels, empty: search.trim() ? text.noResults : text.empty }}
        density={density}
        /* A part of the menu has no order of its own. */
        onReorder={search.trim() ? undefined : onReorder}
        linkComponent={linkComponent}
        toSearch={() => inputRef.current?.focus()}
        onChoose={onChoose}
        {...names}
      />
    </div>
  );
});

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
  { items = [], onItemSelect, labels = {}, searchable = false, ...rest },
  ref
) {
  const List = searchable ? SearchableMenu : MenuList;
  return (
    <List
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
