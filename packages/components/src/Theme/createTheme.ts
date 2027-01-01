import { accentFromColor, type AccentValues } from '@superuikit/tokens/accent';
import type { Theme, ThemePrimitives, ThemeOverrides } from './types';

/** Parts that are a solid step of the color itself. */
const solidParts = [
  'fill',
  'fill-hover',
  'fill-active',
  'photo-fill',
  'control',
  'control-hover',
  'control-active',
  'subtle-text',
  'text',
  'text-hover',
  'text-active',
  'border',
  'focus',
] as const;

/** The whole accent from one color. The color itself is kept exactly as given. */
function getAccent(color: string): Record<'light' | 'dark', Partial<AccentValues>> {
  try {
    const { light, dark } = accentFromColor(color);
    const given = { fill: color, 'photo-fill': color, control: color };
    return { light: { ...light, ...given }, dark: { ...dark, ...given } };
  } catch {
    /* A color that can't be read here, such as a name or var(). It has no steps of its own. */
    const plain = Object.fromEntries(solidParts.map((part) => [part, color]));
    return { light: plain, dark: plain };
  }
}

/**
 * Turns the short settings into token values.
 *
 * `primaryColor` sets the whole accent, for light and dark: main buttons, checked
 * controls, links, outlines, focus rings and progress. It writes the
 * `color-accent-light-*` and `color-accent-dark-*` values, which every section picks
 * from, so a nested theme or density keeps the color.
 */
function primitivesToOverrides(primitives: ThemePrimitives): ThemeOverrides {
  const overrides: ThemeOverrides = {};

  const setAccent = (theme: 'light' | 'dark', parts: Partial<AccentValues>) => {
    for (const [part, value] of Object.entries(parts)) {
      overrides[`color-accent-${theme}-${part}`] = value;
    }
  };
  const setBoth = (value: string, ...parts: (keyof AccentValues)[]) => {
    const set = Object.fromEntries(parts.map((part) => [part, value]));
    setAccent('light', set);
    setAccent('dark', set);
  };
  const { primaryColor, primaryColorHover, primaryColorActive, primaryColorText } = primitives;

  if (primaryColor) {
    const { light, dark } = getAccent(primaryColor);
    setAccent('light', light);
    setAccent('dark', dark);
    overrides['color-action-primary'] = primaryColor;
    overrides['color-accent-fill'] = primaryColor;
  }
  if (primaryColorHover) {
    /* The layer is drawn over the fill. A solid color covers it, so it shows exactly as given. */
    setBoth(primaryColorHover, 'fill-hover', 'layer-hover', 'control-hover');
    overrides['color-action-primary-hover'] = primaryColorHover;
    overrides['color-accent-layer-hover'] = primaryColorHover;
  }
  if (primaryColorActive) {
    setBoth(primaryColorActive, 'fill-active', 'layer-active', 'control-active');
    overrides['color-action-primary-active'] = primaryColorActive;
    overrides['color-accent-layer-active'] = primaryColorActive;
  }
  if (primaryColorText) {
    setBoth(primaryColorText, 'fill-text', 'photo-fill-text');
    overrides['color-action-primary-text'] = primaryColorText;
    overrides['color-accent-fill-text'] = primaryColorText;
  }

  if (primitives.successColor) {
    overrides['color-feedback-success-bg'] = primitives.successColor;
  }
  if (primitives.warningColor) {
    overrides['color-feedback-warning-bg'] = primitives.warningColor;
  }
  if (primitives.dangerColor) {
    overrides['color-feedback-danger-bg'] = primitives.dangerColor;
  }
  if (primitives.infoColor) {
    overrides['color-feedback-info-bg'] = primitives.infoColor;
  }

  if (primitives.fontFamily) {
    overrides['typography-family-body'] = primitives.fontFamily;
    overrides['typography-family-heading'] = primitives.fontFamily;
  }
  if (primitives.monoFontFamily) {
    overrides['typography-family-code'] = primitives.monoFontFamily;
  }

  if (primitives.baseRadius) {
    overrides['radius-component-small'] = primitives.baseRadius;
    overrides['radius-component-medium'] = primitives.baseRadius;
  }

  return overrides;
}

/**
 * Create a theme object from primitives and/or direct overrides.
 */
export function createTheme(config: Omit<Theme, 'name'> & { name?: string }): Theme {
  return {
    name: config.name ?? 'Custom Theme',
    colorScheme: config.colorScheme,
    primitives: config.primitives,
    overrides: {
      ...primitivesToOverrides(config.primitives ?? {}),
      ...(config.overrides ?? {}),
    },
  };
}

/**
 * Convert a theme to a CSS custom properties string.
 * Useful for generating a CSS file from a theme. Use `:root`, or a selector with
 * `data-theme`, `data-accent` or `data-density`, because sections start there.
 */
export function themeToCSS(theme: Theme, selector: string = ':root'): string {
  const overrides = theme.overrides ?? {};
  const lines = Object.entries(overrides).map(
    ([key, value]) => `  --${key}: ${value};`
  );
  if (lines.length === 0) return '';
  return `${selector} {\n${lines.join('\n')}\n}`;
}

/**
 * Convert a theme to a CSSProperties-compatible style object.
 * Used by ThemeProvider to apply as inline CSS variables.
 */
export function themeToStyleVars(theme: Theme): Record<string, string> {
  const overrides = theme.overrides ?? {};
  const vars: Record<string, string> = {};
  for (const [key, value] of Object.entries(overrides)) {
    vars[`--${key}`] = value;
  }
  return vars;
}
