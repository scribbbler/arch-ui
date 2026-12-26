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
  /** How a `checkbox` shows that it is on: a tick, or a small switch for a setting. Defaults to `tick`. */
  mark?: 'tick' | 'switch';
  /** For something that can't be undone, such as deleting. */
  danger?: boolean;
  /** Makes the item a real link, which people can also open in a new tab. Not with `items` or a `checkbox` or `radio`. */
  href?: string;
  /** Where the link opens, such as `_blank` for a new tab. The item then says so. */
  target?: string;
  /** A picture in place of the icon, such as an `Avatar`. The label is then bold, for a person or an account. */
  picture?: ReactNode;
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
export const isSwitch = (item: MenuItem) => item.type === 'checkbox' && item.mark === 'switch';
export const hasSubmenu = (item: MenuItem) => !isGroup(item) && item.items !== undefined;
export const isLink = (item: MenuItem) =>
  item.href !== undefined && !item.items && (item.type ?? 'action') === 'action';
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

/* ─── Search ─────────────────────────────────────────────────────────────────── */

/** Lower case and without accents, so "resume" finds "Résumé". */
const simplify = (text: string) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

/**
 * The items that fit a search, in their groups. An item with a submenu stays when something in
 * it fits. Items that stay are the same objects, so the app knows them again.
 */
export function searchItems(items: MenuItem[], search: string): MenuItem[] {
  const wanted = simplify(search);
  if (!wanted) return items;
  const fits = ({ label, description, detail }: MenuItem) =>
    [label, description, detail].some((text) => typeof text === 'string' && simplify(text).includes(wanted));
  return items.flatMap((item) => {
    if (item.divider) return [];
    if (fits(item)) return [item];
    const inside = item.items ? searchItems(item.items, search) : [];
    return inside.length ? [{ ...item, items: inside }] : [];
  });
}
