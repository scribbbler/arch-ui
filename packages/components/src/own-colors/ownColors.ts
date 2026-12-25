import { useCallback, useEffect, useRef } from 'react';
import { contrast } from '@superuikit/tokens/color';
import { warnOnce } from './warn';
import './ownColors.css';

/* See decisions/0042-let-people-bring-their-own-colors.md. */

/** A background and the text on it. Always both, so that one theme can't make the other unreadable. */
export interface OwnColors {
  /** Any CSS color, or a token such as `var(--color-feedback-info-bg)`. */
  background: string;
  /** Needs a contrast of 4.5:1 with the background. */
  text: string;
}

/** The class that turns the colors on. The second is for anything people can press. */
export const OWN_COLORS_CLASS = 'superui-own-colors';
export const OWN_COLORS_PRESSABLE_CLASS = 'superui-own-colors superui-own-colors--pressable';

/** Hands the colors to the stylesheet. They are data, so they can't be written there. */
export function getOwnColorStyle(
  colors: OwnColors | undefined,
  style?: React.CSSProperties
): React.CSSProperties | undefined {
  if (!colors) return style;
  return {
    '--superui-own-background': colors.background,
    '--superui-own-text': colors.text,
    ...style,
  } as React.CSSProperties;
}

/**
 * Warns in development when the text is hard to read on the background. It reads the colors from
 * the page, so tokens and themes count too. Give the element the ref that this returns.
 */
export function useOwnColorCheck<T extends Element>(
  component: string,
  colors: OwnColors | undefined,
  ref: React.ForwardedRef<T>
): React.Ref<T> {
  const elementRef = useRef<T | null>(null);
  const bothRefs = useCallback(
    (element: T | null) => {
      elementRef.current = element;
      if (typeof ref === 'function') return ref(element);
      if (ref) ref.current = element;
      return undefined;
    },
    [ref]
  );

  const background = colors?.background;
  const text = colors?.text;
  useEffect(() => {
    if (!elementRef.current || !background || !text) return;
    const values = getComputedStyle(elementRef.current);
    const read = (color: string) =>
      color.replace(/var\((--[\w-]+)\)/, (_, name) => values.getPropertyValue(name).trim());
    try {
      const ratio = contrast(read(text), read(background));
      if (ratio < 4.5) {
        warnOnce(
          `${component}: the text color ${text} on ${background} has a contrast of ` +
            `${ratio.toFixed(1)}:1. It needs at least 4.5:1, or people can't read it.`
        );
      }
    } catch {
      /* A color that can't be read here, such as a name. */
    }
  }, [component, background, text]);

  return colors ? bothRefs : ref;
}
