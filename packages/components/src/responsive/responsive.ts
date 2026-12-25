import type { CSSProperties } from 'react';
import './responsive.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

/**
 * The screen sizes, from narrow to wide. Each starts at the breakpoint token with its name,
 * such as `breakpoint-medium` (600px). 'base' is everything below 'small'.
 */
export type ScreenSize = 'base' | 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge';

/** One value, or a value from each screen size up: `{ base: 1, medium: 2 }`. */
export type Responsive<T> = T | Partial<Record<ScreenSize, T>>;

const SCREEN_SIZES: ScreenSize[] = ['base', 'small', 'medium', 'large', 'xlarge', 'xxlarge'];

/* ─── Helper ─────────────────────────────────────────────────────────────────── */

function isByScreen<T>(value: Responsive<T>): value is Partial<Record<ScreenSize, T>> {
  return typeof value === 'object' && value !== null;
}

/**
 * Collects the custom properties of one element. They hold data from props, and the
 * stylesheet uses them.
 */
export function createLayoutVars() {
  const vars: Record<string, string> = {};
  let hasSizes = false;

  return {
    /**
     * Adds one property.
     * @param below The value for screens narrower than the first size in the prop.
     */
    set<T>(name: string, value: Responsive<T> | undefined, toCss: (value: T) => string, below: string) {
      if (value === undefined || value === null) return;
      if (!isByScreen(value)) {
        vars[name] = toCss(value);
        return;
      }
      hasSizes = true;
      let current = below;
      vars[name] = SCREEN_SIZES.map((size) => {
        const own = value[size];
        if (own !== undefined) current = toCss(own);
        return `var(--superui-at-${size}, ${current})`;
      }).join(' ');
    },
    /** The style, with people's own style on top. */
    style(own?: CSSProperties): CSSProperties {
      return { ...(vars as CSSProperties), ...own };
    },
    className(...names: Array<string | false | undefined>): string {
      return [...names, hasSizes && 'superui-responsive'].filter(Boolean).join(' ');
    },
  };
}

/** Turns the name of a token into its value. */
export const tokenVar = (name: string) => `var(--${name})`;
export const asIs = (value: string | number) => String(value);
