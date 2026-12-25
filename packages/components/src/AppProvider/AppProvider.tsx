import { forwardRef, type ReactNode } from 'react';
import { LayerManager } from '../Layer';
import { LocaleProvider, type LocaleProviderProps } from '../Locale';
import { LightTheme, ThemeProvider, type ThemeProviderProps } from '../Theme';

/* See decisions/0044-put-the-providers-in-one-wrapper.md. */

export interface AppProviderProps extends Pick<ThemeProviderProps, 'accent' | 'density'> {
  /** Colors, fonts and corners, from `createTheme`. Defaults to LightTheme. */
  theme?: ThemeProviderProps['theme'];
  /** Your words for the built-in ones. Those you leave out stay in English. */
  locale?: LocaleProviderProps['locale'];
  /**
   * Styles the whole page, also what is outside the app. Set it to false for one part of
   * a page. Defaults to true.
   */
  applyToRoot?: boolean;
  /** Your app. */
  children?: ReactNode;
}

const NO_WORDS: LocaleProviderProps['locale'] = {};

/**
 * AppProvider
 *
 * One wrapper around an app, for its look, its words and its layers.
 *
 * @example
 * <AppProvider theme={kilnStreet} locale={german}>
 *   <App />
 * </AppProvider>
 */
const AppProvider = forwardRef<HTMLDivElement, AppProviderProps>(function AppProvider(
  { theme = LightTheme, accent, density, locale = NO_WORDS, applyToRoot = true, children },
  ref
) {
  return (
    <ThemeProvider theme={theme} accent={accent} density={density} applyToRoot={applyToRoot}>
      <LocaleProvider locale={locale}>
        <LayerManager ref={ref}>{children}</LayerManager>
      </LocaleProvider>
    </ThemeProvider>
  );
});

AppProvider.displayName = 'AppProvider';

export { AppProvider };
