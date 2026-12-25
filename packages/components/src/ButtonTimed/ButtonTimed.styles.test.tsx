import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, interactions, readSource } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Button } from '../Button';
import { ButtonTimed, type ButtonTimedKind, type ButtonTimedSize } from './ButtonTimed';

/**
 * Style regression tests for colors, focus, disabled, and the overlay.
 * See src/test-utils/cascade.ts for how styles are resolved and the limits.
 */
const stylesheets = ['Button/Button.css', 'ButtonTimed/ButtonTimed.css'];
const resolveStyle = createStyleResolver(stylesheets);

const sizes: ButtonTimedSize[] = ['mini', 'compact', 'default', 'large'];

/** Expected [background, text] values for each kind. */
const colors: Record<ButtonTimedKind, Record<'rest' | 'hover' | 'pressed', [string, string]>> = {
  primary: {
    rest: ['var(--color-action-primary)', 'var(--color-action-primary-text)'],
    hover: ['var(--color-action-primary-hover)', 'var(--color-action-primary-text)'],
    pressed: ['var(--color-action-primary-active)', 'var(--color-action-primary-text)'],
  },
  secondary: {
    rest: ['var(--color-action-secondary)', 'var(--color-action-secondary-text)'],
    hover: ['var(--color-action-secondary-hover)', 'var(--color-action-secondary-text)'],
    pressed: ['var(--color-action-secondary-active)', 'var(--color-text-default)'],
  },
  tertiary: {
    rest: ['transparent', 'var(--color-action-ghost-text)'],
    hover: ['var(--color-action-ghost-hover)', 'var(--color-action-ghost-text)'],
    pressed: ['var(--color-action-ghost-active)', 'var(--color-action-ghost-text)'],
  },
  dangerPrimary: {
    rest: ['var(--color-action-destructive)', 'var(--color-action-destructive-text)'],
    hover: ['var(--color-action-destructive-hover)', 'var(--color-action-destructive-text)'],
    pressed: ['var(--color-action-destructive-active)', 'var(--color-action-destructive-text)'],
  },
  dangerSecondary: {
    rest: ['var(--color-feedback-danger-bg)', 'var(--color-feedback-danger-text)'],
    hover: ['var(--color-action-destructive)', 'var(--color-action-destructive-text)'],
    pressed: ['var(--color-action-destructive-active)', 'var(--color-action-destructive-text)'],
  },
  dangerTertiary: {
    rest: ['transparent', 'var(--color-feedback-danger-text)'],
    hover: ['var(--color-feedback-danger-bg)', 'var(--color-feedback-danger-text)'],
    pressed: ['var(--color-action-destructive)', 'var(--color-action-destructive-text)'],
  },
};
const kinds = Object.keys(colors) as ButtonTimedKind[];

const renderButton = (props: { kind: ButtonTimedKind; size?: ButtonTimedSize; disabled?: boolean }) => {
  render(<ButtonTimed initialTime={10} onTimeout={() => undefined} {...props}>Undo</ButtonTimed>);
  return screen.getByRole('button');
};

const getOverlay = (button: HTMLElement) => {
  const overlay = button.querySelector('.superui-button-timed__progress');
  if (!overlay) throw new Error('No overlay');
  return overlay;
};

describe.each(kinds)('ButtonTimed styles — %s', (kind) => {
  it.each(interactions)('uses the $name colors ($states)', ({ name, states }) => {
    const button = renderButton({ kind });
    const [background, text] = colors[kind][name];
    expect(resolveStyle(button, 'background-color', states)).toBe(background);
    expect(resolveStyle(button, 'color', states)).toBe(text);
    // An inset shadow would paint over the background.
    expect(resolveStyle(button, 'box-shadow', states)).toBe('');
  });

  it.each(sizes)('keeps the focus ring while hovered and pressed (%s)', (size) => {
    const button = renderButton({ kind, size });
    interactions.forEach(({ states }) => {
      const shadow = resolveStyle(button, 'box-shadow', ['focus-visible', ...states]);
      expect(shadow.replace(/\s+/g, ' ')).toBe(
        'inset 0 0 0 var(--spacing-2) var(--color-border-focus), 0 0 0 var(--spacing-2) var(--color-border-focus)'
      );
    });
  });

  it('looks disabled in every pointer state', () => {
    const button = renderButton({ kind, disabled: true });
    interactions.forEach(({ states }) => {
      expect(resolveStyle(button, 'background-color', states)).toBe(
        'var(--color-background-disabled)'
      );
      expect(resolveStyle(button, 'color', states)).toBe('var(--color-text-disabled)');
      expect(resolveStyle(button, 'box-shadow', states)).toBe('');
    });
  });
});

describe('ButtonTimed styles — base', () => {
  const properties = [
    'display', 'appearance', 'border', 'outline', 'margin', 'cursor', 'box-sizing', 'font-family',
    'font-weight', 'font-size', 'line-height', 'border-radius', 'min-block-size', 'padding-block',
    'padding-inline', 'white-space',
  ];

  it.each(sizes)('matches Button (%s)', (size) => {
    const timed = renderButton({ kind: 'primary', size });
    render(<Button size={size}>Reference</Button>);
    const reference = screen.getByRole('button', { name: 'Reference' });
    properties.forEach((property) => {
      const expected = resolveStyle(reference, property);
      expect(expected, property).not.toBe('');
      expect(resolveStyle(timed, property), property).toBe(expected);
    });
  });
});

/**
 * Pairs below 4.5:1 without the overlay because of token values. Button has
 * the same contrast. Remove an entry if its token changes.
 */
const tokenLimits: Record<string, number> = {
  'dark primary rest': 3.5,
  'dark primary hover': 2.3,
  'dark primary pressed': 1.6,
  'dark secondary hover': 3.9,
  'dark secondary pressed': 3.2,
  'dark dangerPrimary rest': 3.7,
  'dark dangerPrimary hover': 2.4,
  'dark dangerPrimary pressed': 1.7,
  'dark dangerSecondary hover': 3.7,
  'dark dangerSecondary pressed': 1.7,
  'dark dangerTertiary pressed': 3.7,
};

describe.each(['light', 'dark'] as const)('ButtonTimed styles — contrast, %s theme', (theme) => {
  describe.each(kinds)('%s', (kind) => {
    it.each(interactions)('$name ($states)', ({ name, states }) => {
      const button = renderButton({ kind });
      const text = resolveStyle(button, 'color', states);
      const background = resolveStyle(button, 'background-color', states);
      const overlay = resolveStyle(getOverlay(button), 'background-color', states, '::before', button);
      const uncovered = contrast(text, [background], theme);
      const covered = contrast(text, [background, overlay], theme);

      expect(uncovered).toBeGreaterThanOrEqual(tokenLimits[`${theme} ${kind} ${name}`] ?? 4.5);
      // White on the lightest red is 1.72:1 to start with, so the overlay can't lift it far enough.
      const isLimited = theme === 'dark' && kind === 'dangerSecondary' && name === 'pressed';
      expect(covered).toBeGreaterThanOrEqual(isLimited ? uncovered : 4.5);
    });
  });

  it('shows the timer in the label color at full strength', () => {
    const timer = renderButton({ kind: 'primary' }).querySelector('.superui-button-timed__timer');
    if (!timer) throw new Error('No timer');
    expect(resolveStyle(timer, 'color')).toBe('');
    expect(resolveStyle(timer, 'opacity')).toBe('');
  });
});

describe('ButtonTimed styles — overlay', () => {
  it('sits between the background and the text', () => {
    const button = renderButton({ kind: 'primary' });
    expect(resolveStyle(button, 'isolation')).toBe('isolate');
    expect(resolveStyle(getOverlay(button), 'z-index')).toBe('-1');
  });

  it.each(sizes)('has the same corners as the button (%s)', (size) => {
    const button = renderButton({ kind: 'primary', size });
    expect(resolveStyle(getOverlay(button), 'border-radius')).toBe(
      resolveStyle(button, 'border-radius')
    );
  });

  it('animates over the full time, and only while running', () => {
    const button = renderButton({ kind: 'primary' });
    const get = (property: string) => resolveStyle(getOverlay(button), property, [], '::before');
    expect(get('animation-name')).toBe('superui-button-timed-countdown');
    expect(get('animation-duration')).toBe('var(--superui-button-timed-duration, 0s)');
    expect(get('animation-timing-function')).toBe('linear');
    expect(get('animation-fill-mode')).toBe('both');
    expect(get('animation-play-state')).toBe('running');
  });

  it('defines keyframes that shrink the overlay from full width to nothing', () => {
    const style = document.createElement('style');
    style.textContent = readSource('ButtonTimed/ButtonTimed.css');
    document.head.append(style);
    const overlay = getOverlay(renderButton({ kind: 'primary' }));
    const name = resolveStyle(overlay, 'animation-name', [], '::before');
    const keyframes = Array.from(style.sheet?.cssRules ?? []).find(
      (rule): rule is CSSKeyframesRule => 'name' in rule && rule.name === name
    );
    style.remove();
    const frames = Array.from(keyframes?.cssRules ?? []).map((rule) => {
      const { keyText, style: frame } = rule as CSSKeyframeRule;
      return [keyText.replace('from', '0%').replace('to', '100%'), frame.getPropertyValue('transform')];
    });
    expect(frames).toEqual([
      ['0%', 'scaleX(1)'],
      ['100%', 'scaleX(0)'],
    ]);
  });

  it('covers the whole button and is clipped to its corners', () => {
    const button = renderButton({ kind: 'primary' });
    const overlay = getOverlay(button);
    expect(resolveStyle(button, 'position')).toBe('relative');
    expect(resolveStyle(overlay, 'overflow')).toBe('hidden');
    (['', '::before'] as const).forEach((pseudo) => {
      expect(resolveStyle(overlay, 'position', [], pseudo)).toBe('absolute');
      expect(resolveStyle(overlay, 'inset', [], pseudo)).toMatch(/^0(px)?$/);
    });
    expect(resolveStyle(overlay, 'content', [], '::before')).toBe('""');
  });

  it.each(kinds)('is hidden while disabled, but keeps its place (%s)', (kind) => {
    const overlay = getOverlay(renderButton({ kind, disabled: true }));
    expect(resolveStyle(overlay, 'visibility')).toBe('hidden');
    // display: none or no animation would restart the overlay at full width.
    expect(resolveStyle(overlay, 'display')).toBe('');
    expect(resolveStyle(overlay, 'display', [], '::before')).toBe('');
    expect(resolveStyle(overlay, 'animation-name', [], '::before')).toBe('superui-button-timed-countdown');
    expect(resolveStyle(overlay, 'animation-play-state', [], '::before')).toBe('paused');
  });

  it('is visible while enabled', () => {
    expect(resolveStyle(getOverlay(renderButton({ kind: 'primary' })), 'visibility')).toBe('');
  });

  it('shrinks toward the inline-start edge in both directions', () => {
    const overlay = getOverlay(renderButton({ kind: 'primary' }));
    expect(resolveStyle(overlay, 'transform-origin', [], '::before')).toBe('left');
    overlay.closest('div')?.setAttribute('dir', 'rtl');
    expect(resolveStyle(overlay, 'transform-origin', [], '::before')).toBe('right');
  });

  it('steps with the number instead of animating with reduced motion', () => {
    const resolveReduced = createStyleResolver(stylesheets, { reducedMotion: true });
    const overlay = getOverlay(renderButton({ kind: 'primary' }));
    expect(resolveReduced(overlay, 'transform', [], '::before')).toBe(
      'scaleX(var(--superui-button-timed-progress, 1))'
    );
    expect(resolveReduced(overlay, 'animation', [], '::before')).toBe('none');
  });

  it('draws the inner focus ring again above the overlay', () => {
    const button = renderButton({ kind: 'primary' });
    const overlay = getOverlay(button);
    expect(resolveStyle(overlay, 'box-shadow', ['focus-visible'], '::after', button)).toBe(
      'inset 0 0 0 var(--spacing-2) var(--color-border-focus)'
    );
    expect(resolveStyle(overlay, 'box-shadow', [], '::after', button)).toBe('');
  });
});
