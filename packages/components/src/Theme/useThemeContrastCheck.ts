import { useEffect } from 'react';
import { contrast } from '@superuikit/tokens/color';
import { isDevelopment, warnOnce } from '../own-colors/warn';
import type { Accent, Theme } from './types';

/* See decisions/0044-put-the-providers-in-one-wrapper.md. */

const MINIMUM = 4.5;
const messages = ['info', 'success', 'warning', 'danger'];

/** The text people read most, and what is behind it. */
const PAIRS: [text: string, background: string][] = [
  ...['color-background-default', 'color-background-subtle', 'color-surface-raised'].flatMap(
    (background): [string, string][] => [
      ['color-text-default', background],
      ['color-text-subtle', background],
    ]
  ),
  ['color-text-danger', 'color-background-default'],
  ['color-text-inverse', 'color-background-inverse'],
  ['color-accent-text', 'color-background-default'],
  ['color-accent-fill-text', 'color-accent-fill'],
  ['color-action-secondary-text', 'color-action-secondary'],
  ['color-action-destructive-text', 'color-action-destructive'],
  ['color-field-text', 'color-field-bg'],
  ...messages.map((name): [string, string] => [`color-feedback-${name}-text`, `color-feedback-${name}-bg`]),
];

/**
 * Warns in development when a theme makes text hard to read. It reads the colors from the
 * page, so it sees what people see: the theme, its accent, and everything around it.
 */
export function useThemeContrastCheck(
  theme: Theme,
  accent: Accent | undefined,
  getElement: () => Element | null
) {
  const { name, colorScheme, overrides } = theme;
  const hasOwnColors = accent !== undefined || Object.keys(overrides ?? {}).some((key) => key.includes('color'));

  useEffect(() => {
    const element = getElement();
    if (!element || !hasOwnColors || !isDevelopment()) return;
    const values = getComputedStyle(element);
    const read = (token: string) => values.getPropertyValue(`--${token}`).trim();

    for (const [text, background] of PAIRS) {
      let ratio: number;
      try {
        ratio = contrast(read(text), read(background));
      } catch {
        /* A color that can't be read here, such as a name. */
        continue;
      }
      if (ratio >= MINIMUM) continue;
      warnOnce(
        `Theme "${name}" (${colorScheme}${accent ? `, ${accent}` : ''}): ${text} on ${background} has a contrast of ` +
          `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1. It needs at least ${MINIMUM}:1, or people can't read it.`
      );
    }
  }, [name, colorScheme, overrides, accent, hasOwnColors, getElement]);
}
