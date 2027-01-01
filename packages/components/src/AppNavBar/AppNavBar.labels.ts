export interface AppNavBarLabels {
  /** Name of the navigation. */
  navigation: string;
  /** Name of the button that opens the menu on a phone, and of that menu. */
  menu: string;
  /** Name of the close button of that menu. */
  close: string;
  /** Name of the button of the person menu. Keep the person's name in it. */
  person: (name: string) => string;
}

export const DEFAULT_LABELS: AppNavBarLabels = {
  navigation: 'Application navigation',
  menu: 'Menu',
  close: 'Close',
  person: (name) => `${name}, your account`,
};
