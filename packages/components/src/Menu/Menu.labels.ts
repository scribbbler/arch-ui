export interface MenuLabels {
  /** The first item of a submenu on a phone. It goes back to the menu before it. */
  back: string;
  /** Shown when there are no items. A `Menu` shows nothing unless you set it. */
  empty: string;
}

export const DEFAULT_MENU_LABELS: MenuLabels = {
  back: 'Back',
  empty: 'Nothing here',
};
