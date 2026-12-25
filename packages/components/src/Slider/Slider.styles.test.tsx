import { describe, it, expect } from 'vitest';
import { contrast, type Theme } from '../test-utils/contrast';
import { readSource } from '../test-utils/cascade';

/**
 * Style regression tests. jsdom cannot style the parts of a range input, so
 * these read the rules from the stylesheet.
 */

const css = readSource('Slider/Slider.css');
const themes: Theme[] = ['light', 'dark'];
const rule = (selector: string) => {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf('}', start));
};

describe('Slider styles', () => {
  describe.each(['-webkit-slider-thumb', '-moz-range-thumb'])('::%s', (part) => {
    it('has an accent handle', () => {
      expect(rule(`.superui-slider::${part}`)).toContain('background-color: var(--slider-thumb-bg)');
    });

    it('has the focus ring round the handle, for the keyboard only', () => {
      expect(rule(`.superui-slider:focus-visible::${part}`)).toContain(
        'outline: var(--border-width-focus) solid var(--color-border-focus)'
      );
      expect(css).not.toContain(`:focus::${part}`);
    });
  });

  it('fills the line up to the handle', () => {
    const track = rule('.superui-slider::-webkit-slider-runnable-track');
    expect(track).toContain('var(--slider-fill-bg)');
    expect(track).toContain('var(--superui-slider-progress)');
    expect(rule('.superui-slider::-moz-range-progress')).toContain('var(--slider-fill-bg)');
  });

  it.each(themes)('has a handle and a fill you can see in the %s theme', (theme) => {
    const page = ['var(--color-background-default)'];
    expect(contrast('var(--slider-thumb-bg)', page, theme)).toBeGreaterThanOrEqual(3);
    expect(contrast('var(--slider-fill-bg)', ['var(--slider-track-bg)'], theme)).toBeGreaterThanOrEqual(3);
  });

  it('shows its line, value and handle in high contrast mode', () => {
    const start = css.indexOf('@media (forced-colors: active)');
    expect(start).toBeGreaterThan(-1);
    const high = css.slice(start);
    for (const part of ['-webkit-slider-runnable-track', '-moz-range-track']) {
      expect(high).toMatch(new RegExp(`::${part} \\{\\s+outline: [^;]+ currentColor`));
    }
    expect(high).toContain('linear-gradient(currentColor 0 0)');
    for (const part of ['-moz-range-progress', '-webkit-slider-thumb', '-moz-range-thumb']) {
      expect(high).toMatch(new RegExp(`::${part} \\{\\s+background-color: currentColor`));
    }
  });
});
