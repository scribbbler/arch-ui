import React, { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { Button, type ButtonProps } from '../Button';
import { closesMenu, DEFAULT_MENU_LABELS, Menu, type MenuDensity, type MenuItem, type MenuLabels } from '../Menu';
import { useMenuPlace } from '../placement/useMenuPlace';
import { useWords } from '../Locale/useWords';
import './MenuButton.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface MenuButtonProps extends Omit<ButtonProps<'button'>, 'as' | 'ref'> {
  /** What is in the menu. See `Menu`. */
  items: MenuItem[];
  /** Called when people choose an item, also in a submenu. The menu closes first, unless the item keeps it open. */
  onItemSelect?: (item: MenuItem) => void;
  /** Open or not, kept by your app. */
  isOpen?: boolean;
  /** Open at the start. The button keeps it from there. Defaults to false. */
  defaultIsOpen?: boolean;
  /** Called when the menu wants to open or close. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Where the menu goes if there is room. Defaults to 'bottom'. */
  position?: 'bottom' | 'top';
  /** The end of the button that the menu lines up with. Defaults to 'start'. */
  align?: 'start' | 'end';
  /** Shows an arrow that says there is a menu. Defaults to true. Turn it off for a button with only an icon. */
  showArrow?: boolean;
  /** Shows a search field above the items, for a long menu. Defaults to false. */
  searchable?: boolean;
  /** How much room the items take. 'compact' suits long menus on a computer. Defaults to 'default'. */
  density?: MenuDensity;
  /** Lets people put the items in their own order. Called with all items in the new order. */
  onReorder?: (items: MenuItem[]) => void;
  /** The link of your router, for items with an `href`. Defaults to a plain link. */
  linkComponent?: React.ElementType;
  /** Words to translate or change. */
  labels?: Partial<MenuLabels>;
}

/* ─── The open menu ──────────────────────────────────────────────────────────── */

interface MenuPanelProps {
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  panelRef: React.RefObject<HTMLUListElement | null>;
  id: string;
  labelledBy: string;
  items: MenuItem[];
  labels: Partial<MenuLabels>;
  position: 'bottom' | 'top';
  align: 'start' | 'end';
  searchable: boolean;
  density?: MenuDensity;
  onReorder?: (items: MenuItem[]) => void;
  linkComponent?: React.ElementType;
  focusOn: 'first' | 'last';
  onItemSelect: (item: MenuItem) => void;
  onClose: (focus: 'button' | 'stay') => void;
}

function MenuPanel({ buttonRef, panelRef, labelledBy, position, align, focusOn, labels, onClose, ...rest }: MenuPanelProps) {
  const place = useMenuPlace(buttonRef, panelRef, { side: position === 'top' ? 'above' : 'below', align });
  const isPlaced = place !== null;
  const { empty } = useWords('menu', DEFAULT_MENU_LABELS);

  useLayoutEffect(() => {
    if (!isPlaced) return;
    const search = panelRef.current?.querySelector('input');
    if (search) {
      search.focus();
      return;
    }
    const all = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? []);
    const enabled = all.filter((item) => item.getAttribute('aria-disabled') !== 'true');
    (enabled.at(focusOn === 'last' ? -1 : 0) ?? all[0])?.focus();
  }, [isPlaced, focusOn, panelRef]);

  useEffect(() => {
    const isOutside = (target: EventTarget | null) =>
      !panelRef.current?.contains(target as Node) && !buttonRef.current?.contains(target as Node);
    const handlePress = (event: Event) => {
      if (isOutside(event.target)) onClose('stay');
    };
    document.addEventListener('mousedown', handlePress);
    document.addEventListener('focusin', handlePress);
    return () => {
      document.removeEventListener('mousedown', handlePress);
      document.removeEventListener('focusin', handlePress);
    };
  }, [buttonRef, panelRef, onClose]);

  return (
    <Menu
      ref={panelRef}
      className="superui-menu--floating"
      style={place?.style}
      /* A search field and a menu together are more than a menu. */
      {...(rest.searchable && { role: 'dialog' })}
      aria-labelledby={labelledBy}
      labels={{ empty, ...labels }}
      onKeyDownCapture={(event) => {
        /* In a search, Escape empties it first. */
        if (event.key === 'Escape' && event.target instanceof HTMLInputElement && event.target.value) return;
        /* And it puts down an item that people are moving. */
        if (event.key === 'Escape' && event.currentTarget.querySelector('[data-picked]')) return;
        if (event.key === 'Escape') {
          /* Close only the menu, not a dialog around it. */
          event.preventDefault();
          event.stopPropagation();
          onClose('button');
        } else if (event.key === 'Tab') {
          /* Tab moves on from the button. The menu goes at once, so that Tab can't land in it. */
          flushSync(() => onClose('button'));
        }
      }}
      {...rest}
    />
  );
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * MenuButton
 *
 * A button that opens a menu of actions. It takes the props of `Button`. For a button
 * with only an icon, give it an `aria-label` and turn the arrow off.
 *
 * @example
 * <MenuButton
 *   items={[{ label: 'Edit' }, { label: 'Cancel class', danger: true }]}
 *   onItemSelect={(item) => console.log(item.label)}
 * >
 *   Actions
 * </MenuButton>
 */
const MenuButton = forwardRef<HTMLButtonElement, MenuButtonProps>(function MenuButton(
  {
    items,
    onItemSelect,
    isOpen: isOpenProp,
    defaultIsOpen = false,
    onOpenChange,
    position = 'bottom',
    align = 'start',
    showArrow = true,
    searchable = false,
    density,
    onReorder,
    linkComponent,
    labels = {},
    kind = 'secondary',
    endEnhancer,
    id,
    disabled,
    isLoading,
    onClick,
    onKeyDown,
    ...rest
  },
  ref
) {
  const ownId = useId();
  const buttonId = id ?? `${ownId}-button`;
  const menuId = `${ownId}-menu`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement, []);

  const [isOpenState, setIsOpenState] = useState(defaultIsOpen);
  const [focusOn, setFocusOn] = useState<'first' | 'last'>('first');
  const isOpen = (isOpenProp ?? isOpenState) && !disabled && !isLoading;

  const change = useCallback(
    (next: boolean) => {
      setIsOpenState(next);
      onOpenChange?.(next);
    },
    [onOpenChange]
  );

  const open = (item: 'first' | 'last') => {
    setFocusOn(item);
    change(true);
  };

  const close = useCallback(
    (focus: 'button' | 'stay') => {
      /* Before the menu goes, or focus would fall back to the top of the page. */
      if (focus === 'button') buttonRef.current?.focus();
      change(false);
    },
    [change]
  );

  return (
    <>
      <Button
        ref={buttonRef}
        id={buttonId}
        kind={kind}
        disabled={disabled}
        isLoading={isLoading}
        aria-haspopup={searchable ? 'dialog' : 'menu'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        endEnhancer={
          showArrow ? (
            <>
              {endEnhancer}
              <KeyboardArrowDownIcon className="superui-menu-button__arrow" />
            </>
          ) : (
            endEnhancer
          )
        }
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          (onClick as React.MouseEventHandler<HTMLButtonElement> | undefined)?.(event);
          if (event.defaultPrevented) return;
          if (isOpen) close('button');
          else open('first');
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || isOpen || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
          event.preventDefault();
          open(event.key === 'ArrowDown' ? 'first' : 'last');
        }}
        {...rest}
      />
      {isOpen && (
        <MenuPanel
          buttonRef={buttonRef}
          panelRef={panelRef}
          id={menuId}
          labelledBy={buttonId}
          items={items}
          labels={labels}
          position={position}
          align={align}
          searchable={searchable}
          density={density}
          onReorder={onReorder}
          linkComponent={linkComponent}
          focusOn={focusOn}
          onClose={close}
          onItemSelect={(item) => {
            if (closesMenu(item)) close('button');
            onItemSelect?.(item);
          }}
        />
      )}
    </>
  );
});

export { MenuButton };
export default MenuButton;
