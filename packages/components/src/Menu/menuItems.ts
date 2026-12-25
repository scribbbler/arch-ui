import type { ReactNode } from 'react';

export type MenuItemType = 'action' | 'checkbox' | 'radio' | 'group';

export interface MenuItem {
  /** Display label for the menu item. With `type: 'group'` it is the heading. */
  label: string;
  /** Optional icon rendered before the label. */
  icon?: ReactNode;
  /** Whether the item is disabled. */
  disabled?: boolean;
  /** When true, renders a visual divider instead of a clickable item. */
  divider?: boolean;
  /** Tells items with the same label apart. Not shown. */
  id?: string;
  /**
   * What the item does. `checkbox` turns something on or off. `radio` chooses one of several.
   * `group` puts a heading above its `items`. Defaults to `action`.
   */
  type?: MenuItemType;
  /** On or chosen, for `checkbox` and `radio`. Your app keeps it. */
  checked?: boolean;
  /** For something that can't be undone, such as deleting. */
  danger?: boolean;
  /** A second line that explains the item. */
  description?: ReactNode;
  /** Short text at the end, such as a keyboard shortcut. */
  detail?: ReactNode;
  /** A `Badge` or another small mark at the end. */
  badge?: ReactNode;
  /** The items of a submenu, or of a group. */
  items?: MenuItem[];
  /** Called when people choose this item, before the menu's `onItemSelect`. */
  onSelect?: () => void;
  /** Keeps the menu open after this item. Defaults to true for `checkbox`. */
  keepOpen?: boolean;
}

/** An item with a name of its own, which stays the same when others come and go. */
export interface MenuEntry {
  item: MenuItem;
  key: string;
  /** The entries of a group. */
  entries?: MenuEntry[];
}

export const isGroup = (item: MenuItem) => item.type === 'group';
export const isCheckable = (item: MenuItem) => item.type === 'checkbox' || item.type === 'radio';
export const hasSubmenu = (item: MenuItem) => !isGroup(item) && item.items !== undefined;
export const isEnabled = (item?: MenuItem) => item !== undefined && !item.divider && !item.disabled;

/** Says whether choosing an item closes the menu it is in. */
export const closesMenu = (item: MenuItem) => !(item.keepOpen ?? item.type === 'checkbox');

/** Names each item by its id or label, numbered so that repeated labels stay unique. */
export function getEntries(items: MenuItem[], counts = new Map<string, number>()): MenuEntry[] {
  return items.map((item) => {
    const name = item.divider ? 'divider' : `item-${item.id ?? item.label}`;
    const count = counts.get(name) ?? 0;
    counts.set(name, count + 1);
    const entries = isGroup(item) ? getEntries(item.items ?? [], counts) : undefined;
    return { item, key: `${name}-${count}`, entries };
  });
}

/** The items people can move to, in order, with those in groups. */
export const flatten = (entries: MenuEntry[]): MenuEntry[] =>
  entries.flatMap((entry) => entry.entries ? flatten(entry.entries) : entry.item.divider ? [] : [entry]);
