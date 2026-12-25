/**
 * Super UI Theme Types
 *
 * Themes are partial overrides of CSS custom properties.
 * Only specify the tokens you want to change.
 */

export interface ThemePrimitives {
  // Brand colors
  /**
   * One color for main buttons, checked controls, links, focus rings and progress.
   * Give a solid hex, rgb(), hsl() or oklch() color, and the label and the other
   * steps are worked out so they can be read. A color name, var(), color-mix() or a
   * see-through color can't be read here, so also set `primaryColorText` and check the
   * contrast yourself.
   *
   * The color is kept exactly. A very dark or very light one can make checked controls
   * and buttons hard to see on a page of the same tone, so check both light and dark.
   */
  primaryColor?: string;
  primaryColorHover?: string;
  primaryColorActive?: string;
  primaryColorText?: string;

  // Neutral palette
  black?: string;
  white?: string;
  gray50?: string;
  gray100?: string;
  gray200?: string;
  gray300?: string;
  gray400?: string;
  gray500?: string;
  gray600?: string;
  gray700?: string;
  gray800?: string;
  gray900?: string;

  // Feedback
  successColor?: string;
  warningColor?: string;
  dangerColor?: string;
  infoColor?: string;

  // Typography
  fontFamily?: string;
  monoFontFamily?: string;

  // Radius
  baseRadius?: string;
}

export interface ThemeOverrides {
  /** Override any CSS custom property. Keys are token names without the -- prefix. */
  [tokenName: string]: string;
}

/** The built-in accents, or the name of your own `[data-accent]` rule. */
export type Accent =
  | 'black'
  | 'blue'
  | 'purple'
  | 'magenta'
  | 'teal'
  | 'green'
  | (string & Record<never, never>);

export type Density = 'comfortable' | 'compact';

export interface Theme {
  /** Human-readable name for the theme */
  name: string;
  /** Light or dark base */
  colorScheme: 'light' | 'dark';
  /** High-level brand primitives that map to multiple tokens */
  primitives?: ThemePrimitives;
  /** Direct token overrides (key = token name without --, value = CSS value) */
  overrides?: ThemeOverrides;
}
