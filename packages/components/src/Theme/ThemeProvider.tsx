import React, { createContext, useContext, useCallback, useInsertionEffect, useMemo, useRef } from 'react';
import type { Accent, Density, Theme } from './types';
import { themeToStyleVars } from './createTheme';
import { useThemeContrastCheck } from './useThemeContrastCheck';
import { useFieldFocusTracking } from '../field-focus/fieldFocus';
import './Theme.css';

const ThemeContext = createContext<Theme | null>(null);

interface ThemeSection {
  /** The theme's own values, as custom properties. */
  vars: Record<string, string>;
  accent?: Accent;
  density?: Density;
}

/** Set when a provider styles a section and not the whole page. */
const ThemeSectionContext = createContext<ThemeSection | null>(null);

export interface ThemeProviderProps {
  /** The theme to apply */
  theme: Theme;
  /**
   * Color of main actions, selected items, links and focus rings. Leave it out to keep
   * the one around it. The page starts with black.
   */
  accent?: Accent;
  /** Compact makes controls and gaps smaller. Leave it out to keep the density around it. */
  density?: Density;
  /** Apply to document root instead of a wrapper div. Default false. */
  applyToRoot?: boolean;
  children: React.ReactNode;
}

/**
 * ThemeProvider
 *
 * Gives a section, or the whole page, its own theme, accent color and density.
 * They are written as `data-theme`, `data-accent` and `data-density`, and can be nested.
 *
 * @example
 * const myTheme = createTheme({
 *   colorScheme: 'light',
 *   primitives: { fontFamily: 'Georgia, serif' },
 * });
 *
 * <ThemeProvider theme={myTheme} accent="purple" density="compact">
 *   <App />
 * </ThemeProvider>
 */
export function ThemeProvider({
  theme,
  accent,
  density,
  applyToRoot = false,
  children,
}: ThemeProviderProps) {
  const vars = useMemo(() => themeToStyleVars(theme), [theme]);
  const section = useMemo(() => ({ vars, accent, density }), [vars, accent, density]);
  const { colorScheme } = theme;
  useFieldFocusTracking();

  /* Runs before every layout effect. In a later one, a component inside that measures itself makes the
     browser work out the colors first, and people then see them fade from black to the accent.
     It does nothing on a server, so a page made there needs the attributes on its html element.
     Afterwards the page gets back what was there before, also when the server wrote the same values:
     they belong to the page, and the provider can't tell who they were for. */
  useInsertionEffect(() => {
    if (!applyToRoot) return;
    const root = document.documentElement;
    const attributes = { 'data-theme': colorScheme, 'data-accent': accent, 'data-density': density };
    const undo: (() => void)[] = [];

    for (const [name, value] of Object.entries(attributes)) {
      if (value === undefined) continue;
      const previous = root.getAttribute(name);
      root.setAttribute(name, value);
      undo.push(() =>
        previous === null ? root.removeAttribute(name) : root.setAttribute(name, previous)
      );
    }

    /* A light theme has to take the class away, because it also turns on the dark colors. */
    for (const [name, isOn] of [['dark', colorScheme === 'dark'], ['superui-theme', true]] as const) {
      const previous = root.classList.contains(name);
      root.classList.toggle(name, isOn);
      undo.push(() => root.classList.toggle(name, previous));
    }

    for (const [prop, value] of Object.entries(vars)) {
      const previous = root.style.getPropertyValue(prop);
      root.style.setProperty(prop, value);
      undo.push(() => root.style.setProperty(prop, previous));
    }

    return () => undo.forEach((restore) => restore());
  }, [applyToRoot, colorScheme, accent, density, vars]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const getElement = useCallback(() => (applyToRoot ? document.documentElement : wrapperRef.current), [applyToRoot]);
  /* After the effect above, which puts the values on the page. */
  useThemeContrastCheck(theme, accent, getElement);

  if (applyToRoot) {
    return (
      <ThemeContext.Provider value={theme}>
        <ThemeSectionContext.Provider value={null}>{children}</ThemeSectionContext.Provider>
      </ThemeContext.Provider>
    );
  }

  return (
    <ThemeContext.Provider value={theme}>
      <ThemeSectionContext.Provider value={section}>
        <div
          ref={wrapperRef}
          style={vars as React.CSSProperties}
          data-theme={colorScheme}
          data-accent={accent}
          data-density={density}
          className={colorScheme === 'dark' ? 'superui-theme dark' : 'superui-theme'}
        >
          {children}
        </div>
      </ThemeSectionContext.Provider>
    </ThemeContext.Provider>
  );
}

/**
 * Hook to access the current theme.
 * Returns null if no ThemeProvider is present.
 */
export function useTheme(): Theme | null {
  return useContext(ThemeContext);
}

/**
 * What a surrounding ThemeProvider sets on its section, for content that leaves the
 * section, such as a Portal. Null when there is none. Not part of the public API.
 */
export function useThemeSection(): ThemeSection | null {
  return useContext(ThemeSectionContext);
}

export { ThemeContext };
