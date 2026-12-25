import { afterEach, beforeEach, describe, it, expect, vi, type MockInstance } from 'vitest';
import { render } from '@testing-library/react';
import { createTheme, DarkTheme, LightTheme, ThemeProvider } from '.';

let warn: MockInstance;
beforeEach(() => { warn = vi.spyOn(console, 'warn').mockImplementation(() => {}); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); });

const theme = (name: string, overrides: Record<string, string>) => createTheme({ name, colorScheme: 'light', overrides });
const pale = { 'color-text-subtle': '#aaaaaa', 'color-background-default': '#ffffff' };

describe('ThemeProvider — contrast check', () => {
  it.each([false, true])('names the theme, both colors and the contrast, once (whole page: %s)', (applyToRoot) => {
    const own = theme(`Pale ${applyToRoot}`, pale);
    const ui = <ThemeProvider theme={own} applyToRoot={applyToRoot}>Text</ThemeProvider>;
    render(ui).unmount();
    render(ui);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toMatch(/Theme "Pale \w+" \(light\): color-text-subtle on color-background-default has a contrast of 2\.3:1/);
  });

  it('is silent when text can be read, or a color has no number', () => {
    render(<ThemeProvider theme={theme('Fine', { ...pale, 'color-text-subtle': '#555555' })}>Text</ThemeProvider>);
    render(<ThemeProvider theme={theme('Name', { ...pale, 'color-text-subtle': 'silver' })}>Text</ThemeProvider>);
    render(<ThemeProvider theme={LightTheme}><ThemeProvider theme={DarkTheme} accent="blue">Text</ThemeProvider></ThemeProvider>);
    expect(warn).not.toHaveBeenCalled();
  });

  it('checks again when the theme changes', () => {
    const { rerender } = render(<ThemeProvider theme={theme('One', { ...pale, 'color-text-subtle': '#555555' })}>Text</ThemeProvider>);
    rerender(<ThemeProvider theme={theme('Two', pale)}>Text</ThemeProvider>);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('does nothing in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    render(<ThemeProvider theme={theme('Live', pale)}>Text</ThemeProvider>);
    expect(warn).not.toHaveBeenCalled();
  });
});
