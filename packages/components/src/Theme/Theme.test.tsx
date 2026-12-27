import React, { StrictMode, useLayoutEffect } from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, render, screen } from '@testing-library/react';
import { renderHook } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeProvider';
import { createTheme, themeToCSS, themeToStyleVars } from './createTheme';
import { accentFromColor } from '@superuikit/tokens/accent';
import type { Theme } from './types';
import { createStyleResolver, readSource } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';

/* ─── createTheme ───────────────────────────────────────────────────────────── */

describe('createTheme', () => {
  it('returns a theme object with a default name', () => {
    const theme = createTheme({ colorScheme: 'light' });
    expect(theme.name).toBe('Custom Theme');
    expect(theme.colorScheme).toBe('light');
  });

  it('accepts a custom name', () => {
    const theme = createTheme({ name: 'My Brand', colorScheme: 'dark' });
    expect(theme.name).toBe('My Brand');
  });

  it('maps primaryColor primitive to action and accent overrides', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { primaryColor: '#E11900' },
    });
    expect(theme.overrides?.['color-action-primary']).toBe('#E11900');
    expect(theme.overrides?.['color-accent-fill']).toBe('#E11900');
    expect(theme.overrides).not.toHaveProperty('color-background-primary');
  });

  it('maps primaryColorHover primitive', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { primaryColorHover: '#CC1600' },
    });
    expect(theme.overrides?.['color-action-primary-hover']).toBe('#CC1600');
    expect(theme.overrides?.['color-accent-layer-hover']).toBe('#CC1600');
  });

  it('maps fontFamily primitive to typography overrides', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { fontFamily: 'Inter, sans-serif' },
    });
    for (const name of ['body', 'heading']) {
      expect(theme.overrides?.[`typography-family-${name}`]).toBe('Inter, sans-serif');
    }
    expect(theme.overrides).not.toHaveProperty('typography-family-code');
  });

  it('maps baseRadius to both small and medium radius tokens', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { baseRadius: '8px' },
    });
    expect(theme.overrides?.['radius-component-small']).toBe('8px');
    expect(theme.overrides?.['radius-component-medium']).toBe('8px');
  });

  it('allows direct overrides to take precedence over primitives', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { primaryColor: '#E11900' },
      overrides: { 'color-action-primary': '#0000FF' },
    });
    expect(theme.overrides?.['color-action-primary']).toBe('#0000FF');
  });

  it('maps feedback color primitives', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: {
        successColor: '#00A651',
        warningColor: '#FFA500',
        dangerColor: '#FF0000',
        infoColor: '#0070F3',
      },
    });
    expect(theme.overrides?.['color-feedback-success-bg']).toBe('#00A651');
    expect(theme.overrides?.['color-feedback-warning-bg']).toBe('#FFA500');
    expect(theme.overrides?.['color-feedback-danger-bg']).toBe('#FF0000');
    expect(theme.overrides?.['color-feedback-info-bg']).toBe('#0070F3');
  });
});

/* ─── primaryColor ──────────────────────────────────────────────────────────── */

describe('createTheme with a primaryColor', () => {
  const accentRule = readSource('../../tokens/build/css/tokens.css').match(
    /\[data-accent="black"\],\s*\[data-own-accent="black"\] \{([^}]+)\}/,
  )?.[1];
  const accentNames = Array.from((accentRule ?? '').matchAll(/--([\w-]+):/g), ([, name]) => name);
  const get = (primitives: Theme['primitives']) =>
    createTheme({ colorScheme: 'light', primitives }).overrides ?? {};

  it.each(['#E11900', '#ffd400', 'rgb(11 11 11)', 'hsl(210, 80%, 40%)', 'oklch(60% 0.2 300)'])(
    'sets every value an accent has, for light and dark, from %s',
    (primaryColor) => {
      const values = get({ primaryColor });
      expect(accentNames).toHaveLength(36);
      for (const name of accentNames) expect(values, name).toHaveProperty(name);
      for (const theme of ['light', 'dark'] as const) {
        const part = (name: string) => values[`color-accent-${theme}-${name}`];
        expect(part('fill')).toBe(primaryColor);
        expect(part('control')).toBe(primaryColor);
        /* The fill in a form the test can read */
        const fill = accentFromColor(primaryColor)[theme].fill;
        expect(contrast(part('fill-text'), [fill], theme)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(part('text'), [], theme)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(part('focus'), [], theme)).toBeGreaterThanOrEqual(3);
        expect(part('control-hover')).not.toBe(fill);
      }
    },
  );

  it.each(['rebeccapurple', 'var(--my-brand)', 'rgb(0 0 0 / 50%)'])(
    'uses %s as it is, though its label can only be set by hand',
    (primaryColor) => {
      const values = get({ primaryColor, primaryColorText: 'white' });
      for (const theme of ['light', 'dark']) {
        for (const part of ['fill', 'control', 'text', 'border', 'focus']) {
          expect(values[`color-accent-${theme}-${part}`]).toBe(primaryColor);
        }
        expect(values[`color-accent-${theme}-fill-text`]).toBe('white');
      }
      expect(get({ primaryColor })).not.toHaveProperty('color-accent-light-fill-text');
    },
  );

  it('keeps the hover, pressed and label colors you give, in nested sections too', () => {
    const values = get({
      primaryColor: '#E11900',
      primaryColorHover: '#CC1600',
      primaryColorActive: '#AA1200',
      primaryColorText: '#FFFFEE',
    });
    for (const theme of ['light', 'dark']) {
      for (const kind of ['fill', 'layer', 'control']) {
        expect(values[`color-accent-${theme}-${kind}-hover`]).toBe('#CC1600');
        expect(values[`color-accent-${theme}-${kind}-active`]).toBe('#AA1200');
      }
      expect(values[`color-accent-${theme}-fill-text`]).toBe('#FFFFEE');
    }
  });
});

/* ─── themeToCSS ────────────────────────────────────────────────────────────── */

describe('themeToCSS', () => {
  it('generates a valid CSS string with :root selector by default', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { primaryColor: '#E11900' },
    });
    const css = themeToCSS(theme);
    expect(css).toContain(':root {');
    expect(css).toContain('--color-action-primary: #E11900;');
    expect(css).toContain('}');
  });

  it('accepts a custom selector', () => {
    const theme = createTheme({
      colorScheme: 'dark',
      primitives: { primaryColor: '#E11900' },
    });
    const css = themeToCSS(theme, '.dark-theme');
    expect(css).toContain('.dark-theme {');
  });

  it('returns empty string for theme with no overrides', () => {
    const theme: Theme = { name: 'Empty', colorScheme: 'light', overrides: {} };
    const css = themeToCSS(theme);
    expect(css).toBe('');
  });
});

/* ─── themeToStyleVars ──────────────────────────────────────────────────────── */

describe('themeToStyleVars', () => {
  it('generates CSS variable object with -- prefix', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { primaryColor: '#E11900' },
    });
    const vars = themeToStyleVars(theme);
    expect(vars['--color-action-primary']).toBe('#E11900');
    expect(vars['--color-accent-fill']).toBe('#E11900');
  });

  it('returns an empty object for a theme with no overrides', () => {
    const theme: Theme = { name: 'Empty', colorScheme: 'light', overrides: {} };
    const vars = themeToStyleVars(theme);
    expect(Object.keys(vars)).toHaveLength(0);
  });
});

/* ─── useTheme ──────────────────────────────────────────────────────────────── */

describe('useTheme', () => {
  it('returns null without a ThemeProvider', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current).toBeNull();
  });

  it('returns the theme when inside a ThemeProvider', () => {
    const theme = createTheme({
      name: 'Test Theme',
      colorScheme: 'light',
      primitives: { primaryColor: '#E11900' },
    });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ThemeProvider theme={theme}>{children}</ThemeProvider>
    );
    const { result } = renderHook(() => useTheme(), { wrapper });
    expect(result.current).not.toBeNull();
    expect(result.current?.name).toBe('Test Theme');
    expect(result.current?.colorScheme).toBe('light');
  });
});

/* ─── ThemeProvider ─────────────────────────────────────────────────────────── */

describe('ThemeProvider', () => {
  it('renders children', () => {
    const theme = createTheme({ colorScheme: 'light' });
    render(
      <ThemeProvider theme={theme}>
        <span>App content</span>
      </ThemeProvider>,
    );
    expect(screen.getByText('App content')).toBeInTheDocument();
  });

  it('applies CSS variables as inline styles on wrapper div', () => {
    const theme = createTheme({
      colorScheme: 'light',
      primitives: { primaryColor: '#E11900' },
    });
    render(
      <ThemeProvider theme={theme}>
        <span data-testid="child">Content</span>
      </ThemeProvider>,
    );
    const wrapper = screen.getByTestId('child').parentElement!;
    expect(wrapper.style.getPropertyValue('--color-action-primary')).toBe('#E11900');
  });

  it('sets data-theme="dark" when colorScheme is dark', () => {
    const theme = createTheme({ colorScheme: 'dark' });
    render(
      <ThemeProvider theme={theme}>
        <span data-testid="child">Content</span>
      </ThemeProvider>,
    );
    const wrapper = screen.getByTestId('child').parentElement!;
    expect(wrapper).toHaveAttribute('data-theme', 'dark');
  });

  it('sets data-theme for light themes too, so its values reach every token', () => {
    const theme = createTheme({ colorScheme: 'light' });
    render(
      <ThemeProvider theme={theme}>
        <span data-testid="child">Content</span>
      </ThemeProvider>,
    );
    const wrapper = screen.getByTestId('child').parentElement!;
    expect(wrapper).toHaveAttribute('data-theme', 'light');
    expect(wrapper).not.toHaveClass('dark');
  });

  it('sets the accent and density, and leaves them out when not given', () => {
    const theme = createTheme({ colorScheme: 'light' });
    const { container, rerender } = render(
      <ThemeProvider theme={theme} accent="purple" density="compact">Content</ThemeProvider>,
    );
    expect(container.firstChild).toHaveAttribute('data-accent', 'purple');
    expect(container.firstChild).toHaveAttribute('data-density', 'compact');

    rerender(<ThemeProvider theme={theme}>Content</ThemeProvider>);
    expect(container.firstChild).not.toHaveAttribute('data-accent');
    expect(container.firstChild).not.toHaveAttribute('data-density');
  });

  it('takes its font from the body font token', () => {
    const { container } = render(
      <ThemeProvider theme={createTheme({ colorScheme: 'light' })}>Content</ThemeProvider>,
    );
    const resolve = createStyleResolver(['Theme/Theme.css']);
    expect(resolve(container.firstElementChild as Element, 'font-family')).toBe(
      'var(--typography-family-body)',
    );
  });
});

describe('ThemeProvider with applyToRoot', () => {
  const root = document.documentElement;
  afterEach(() => {
    root.removeAttribute('data-theme');
    root.removeAttribute('data-accent');
    root.removeAttribute('class');
  });

  it('sets everything on the page, and puts it back after', () => {
    root.setAttribute('data-theme', 'dark');
    root.setAttribute('data-accent', 'teal');
    root.classList.add('dark');
    const theme = createTheme({ colorScheme: 'light', primitives: { baseRadius: '2px' } });
    const { unmount } = render(
      <ThemeProvider theme={theme} accent="blue" density="compact" applyToRoot>Content</ThemeProvider>,
    );
    expect(root).toHaveAttribute('data-theme', 'light');
    expect(root).toHaveAttribute('data-accent', 'blue');
    expect(root).toHaveAttribute('data-density', 'compact');
    expect(root).not.toHaveClass('dark');
    expect(root.style.getPropertyValue('--radius-component-medium')).toBe('2px');

    unmount();
    expect(root).toHaveAttribute('data-theme', 'dark');
    expect(root).toHaveAttribute('data-accent', 'teal');
    expect(root).not.toHaveAttribute('data-density');
    expect(root).toHaveClass('dark');
    expect(root).not.toHaveClass('superui-theme');
    expect(root.style.getPropertyValue('--radius-component-medium')).toBe('');
  });

  const light = createTheme({ colorScheme: 'light', primitives: { baseRadius: '2px' } });
  const dark = createTheme({ colorScheme: 'dark' });
  const getLook = () => ['data-theme', 'data-accent', 'data-density'].map((name) => root.getAttribute(name));

  /** Notes the look of the page at the moment a component inside would measure itself. */
  function Measures({ onMeasure }: { onMeasure: (look: (string | null)[]) => void }) {
    useLayoutEffect(() => { onMeasure([...getLook(), root.style.getPropertyValue('--radius-component-medium')]); });
    return null;
  }

  it('is there before anything inside measures itself, so no color fades in', () => {
    const seen: (string | null)[][] = [];
    const view = (theme: Theme, accent: string, density: 'compact' | 'comfortable') => (
      <ThemeProvider theme={theme} accent={accent} density={density} applyToRoot>
        <Measures onMeasure={(look) => { seen.push(look); }} />
      </ThemeProvider>
    );
    const { rerender } = render(view(light, 'blue', 'compact'));
    rerender(view(dark, 'teal', 'comfortable'));
    expect(seen).toEqual([['light', 'blue', 'compact', '2px'], ['dark', 'teal', 'comfortable', '']]);
    expect(root).toHaveClass('dark');
  });

  it('works the same in strict mode', () => {
    const view = (accent?: string) => (
      <StrictMode><ThemeProvider theme={light} accent={accent} applyToRoot>Content</ThemeProvider></StrictMode>
    );
    const { rerender, unmount } = render(view('blue'));
    expect(getLook()).toEqual(['light', 'blue', null]);
    rerender(view());
    expect(getLook()).toEqual(['light', null, null]);
    unmount();
    expect(getLook()).toEqual([null, null, null]);
    expect(root.style.getPropertyValue('--radius-component-medium')).toBe('');
  });

  it('leaves the page alone when a section inside has its own look', () => {
    const view = (accent: string) => (
      <ThemeProvider theme={light} accent="blue" applyToRoot>
        <ThemeProvider theme={dark} accent={accent} density="compact"><p>Section</p></ThemeProvider>
      </ThemeProvider>
    );
    const { rerender, unmount } = render(view('teal'));
    rerender(view('green'));
    expect(getLook()).toEqual(['light', 'blue', null]);
    expect(screen.getByText('Section').parentElement).toHaveAttribute('data-accent', 'green');
    expect(screen.getByText('Section').parentElement).toHaveAttribute('data-density', 'compact');
    unmount();
    expect(getLook()).toEqual([null, null, null]);
  });

  it('keeps what a server wrote, before and after the app', async () => {
    const problems = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const app = <ThemeProvider theme={light} accent="blue" density="compact" applyToRoot><p>Content</p></ThemeProvider>;
    const container = document.createElement('div');
    container.innerHTML = renderToString(app);
    expect(getLook()).toEqual([null, null, null]);
    root.setAttribute('data-accent', 'blue');

    const client = await act(async () => hydrateRoot(container, app));
    expect(getLook()).toEqual(['light', 'blue', 'compact']);
    await act(async () => client.unmount());
    expect(getLook()).toEqual([null, 'blue', null]);
    expect(problems).not.toHaveBeenCalled();
    problems.mockRestore();
  });
});
