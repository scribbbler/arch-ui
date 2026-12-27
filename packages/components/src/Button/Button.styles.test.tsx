import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, interactions, readSource } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { Banner } from '../Banner';
import { ButtonGroup } from '../ButtonGroup';
import { SystemBanner } from '../SystemBanner';
import { Button, type ButtonKind } from './Button';

/**
 * Style regression tests for hover, pressed, focus, selected, and disabled.
 * See src/test-utils/cascade.ts for how styles are resolved and the limits.
 */

// Button.css comes first because the other components import Button before their own styles.
const resolveStyle = createStyleResolver([
  'Button/Button.css',
  'ButtonGroup/ButtonGroup.css',
  'Banner/Banner.css',
  'SystemBanner/SystemBanner.css',
]);

/* ─── Tests ──────────────────────────────────────────────────────────────────── */

const allKinds: ButtonKind[] = [
  'primary',
  'secondary',
  'tertiary',
  'minimal',
  'dangerPrimary',
  'dangerSecondary',
  'dangerTertiary',
];
const selectableKinds = allKinds.filter((kind) => kind !== 'minimal');

const toValue = (token: string) => `var(--${token})`;
const layer = (token: string) => (token ? `linear-gradient(var(--${token}) 0 0)` : 'none');

/** Expected [fill, text] tokens for each kind. Hover and pressed keep both. */
const colors: Record<ButtonKind, [string, string]> = {
  primary: ['color-action-primary', 'color-action-primary-text'],
  secondary: ['color-action-secondary', 'color-action-secondary-text'],
  tertiary: ['color-action-ghost', 'color-action-ghost-text'],
  minimal: ['color-action-ghost', 'color-action-ghost-text'],
  dangerPrimary: ['color-action-destructive', 'color-action-destructive-text'],
  dangerSecondary: ['color-action-secondary', 'color-action-destructive-quiet-text'],
  dangerTertiary: ['color-action-ghost', 'color-action-destructive-quiet-text'],
};

/** The see-through layer over the fill. */
const quietLayers = { rest: '', hover: 'color-background-hover', pressed: 'color-background-active' };
const mainLayers = { rest: '', hover: 'color-accent-layer-hover', pressed: 'color-accent-layer-active' };

const ring = 'var(--button-ring-width) solid var(--color-border-focus)';
const gap = 'inset 0 0 0 var(--button-ring-width) var(--button-ring-inner)';

/**
 * Delete buttons in dark, kept like this on purpose. Record 0017 lists them under
 * "Kept like Base, below our contrast target". Remove an entry if its color changes.
 */
const approvedLimits: Record<string, number> = {
  'dark dangerPrimary pressed': 4.2,
  'dark dangerSecondary hover': 4.2,
  'dark dangerSecondary pressed': 3.6,
};

describe('Button styles — colors', () => {
  describe.each(allKinds)('%s', (kind) => {
    it.each(interactions)('uses the $name colors ($states)', ({ name, states }) => {
      render(<Button kind={kind}>Label</Button>);
      const button = screen.getByRole('button');
      const [fill, text] = colors[kind];
      const isMinimal = kind === 'minimal';
      const layers = kind === 'primary' ? mainLayers : quietLayers;

      expect(resolveStyle(button, 'background-color', states)).toBe(toValue(fill));
      expect(resolveStyle(button, 'color', states)).toBe(
        toValue(isMinimal && name !== 'rest' ? 'color-text-subtle' : text)
      );
      expect(resolveStyle(button, 'background-image', states)).toBe(
        layer(isMinimal ? '' : layers[name])
      );
      expect(resolveStyle(button, 'box-shadow', states)).toBe('');
    });

    it.each(['light', 'dark'] as const)('has readable text in the %s theme', (theme) => {
      render(<Button kind={kind}>Label</Button>);
      const button = screen.getByRole('button');
      interactions.forEach(({ name, states }) => {
        const get = (property: string) => resolveStyle(button, property, states);
        expect(
          contrast(get('color'), [get('background-color'), get('background-image')], theme),
          name
        ).toBeGreaterThanOrEqual(approvedLimits[`${theme} ${kind} ${name}`] ?? 4.5);
      });
    });
  });

  it('puts an icon in place of the words in the middle', () => {
    render(<Button shape="square" aria-label="More"><svg /></Button>);
    const label = screen.getByRole('button').querySelector('.superui-button__label') as Element;
    expect(resolveStyle(label, 'display')).toBe('flex');
  });

  it('has small corners only when it is very small, also as a square', () => {
    const corner = (size: 'xsmall' | 'small' | 'large', shape: 'default' | 'square') => {
      const { container } = render(<Button size={size} shape={shape} aria-label="More" />);
      return resolveStyle(container.firstElementChild as Element, 'border-radius');
    };
    expect(corner('xsmall', 'square')).toBe('var(--button-radius-small)');
    expect(corner('small', 'default')).toBe('var(--button-radius)');
    expect(corner('large', 'square')).toBe('var(--button-radius)');
  });
});

describe('Button styles — selected contrast', () => {
  describe.each(selectableKinds)('%s', (kind) => {
    describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
      it.each(interactions)('has readable text: $name ($states)', ({ states }) => {
        render(<Button kind={kind} isSelected>Label</Button>);
        const button = screen.getByRole('button');
        const text = resolveStyle(button, 'color', states);
        const background = resolveStyle(button, 'background-color', states);
        const image = resolveStyle(button, 'background-image', states);

        /* The gap is a line at the edge, so nothing covers the background. */
        expect(['', gap]).toContain(resolveStyle(button, 'box-shadow', states));
        expect(contrast(text, [background, image], theme)).toBeGreaterThanOrEqual(4.5);
      });
    });
  });

  it('gives selected secondary the main fill and its layers', () => {
    render(<Button kind="secondary" isSelected>Label</Button>);
    const button = screen.getByRole('button');
    interactions.forEach(({ name, states }) => {
      expect(resolveStyle(button, 'background-color', states)).toBe('var(--color-action-primary)');
      expect(resolveStyle(button, 'background-image', states)).toBe(layer(mainLayers[name]));
    });
    expect(resolveStyle(button, 'outline')).toBe('none');
  });

  it.each([
    ['primary', 'var(--color-border-selected)'],
    ['tertiary', 'var(--color-border-selected)'],
    ['dangerPrimary', 'var(--color-border-selected)'],
    ['dangerTertiary', 'currentColor'],
  ] as const)('gives selected %s a ring and keeps its fill', (kind, color) => {
    render(<Button kind={kind} isSelected>Label</Button>);
    const button = screen.getByRole('button');
    expect(resolveStyle(button, 'background-color')).toBe(toValue(colors[kind][0]));
    expect(resolveStyle(button, 'outline')).toBe(`var(--button-ring-width) solid ${color}`);
    expect(resolveStyle(button, 'box-shadow')).toBe(gap);
  });
});

describe('Button styles — focus ring', () => {
  describe.each(allKinds)('%s', (kind) => {
    it.each([false, true])('keeps the ring while hovered and pressed (selected: %s)', (isSelected) => {
      render(<Button kind={kind} isSelected={isSelected}>Label</Button>);
      const button = screen.getByRole('button');

      interactions.forEach(({ states }) => {
        expect(resolveStyle(button, 'outline', ['focus-visible', ...states])).toBe(ring);
        expect(resolveStyle(button, 'box-shadow', ['focus-visible', ...states])).toBe(gap);
      });
    });
  });

  it('shows nothing extra after a click', () => {
    render(<Button>Label</Button>);
    expect(resolveStyle(screen.getByRole('button'), 'outline', ['focus'])).toBe('none');
  });

  it('shows on a disabled link, which Tab can still reach', () => {
    render(<Button as="a" href="/" disabled isSelected data-testid="button">Label</Button>);
    expect(resolveStyle(screen.getByTestId('button'), 'outline', ['focus-visible'])).toBe(ring);
  });
});

describe('Button styles — disabled', () => {
  const variants = [
    { name: 'disabled button', props: { disabled: true } },
    { name: 'disabled link', props: { as: 'a' as const, disabled: true } },
  ];

  describe.each(allKinds)('%s', (kind) => {
    it.each(variants)('looks disabled when selected: $name', ({ props }) => {
      render(<Button kind={kind} isSelected data-testid="button" {...props}>Label</Button>);
      const button = screen.getByTestId('button');

      // Pointer events are off, but a held press or a sticky hover can remain.
      interactions.forEach(({ states }) => {
        expect(resolveStyle(button, 'background-color', states)).toBe(
          'var(--color-background-disabled)'
        );
        expect(resolveStyle(button, 'background-image', states)).toBe('none');
        expect(resolveStyle(button, 'color', states)).toBe('var(--color-text-disabled)');
        expect(resolveStyle(button, 'outline', states)).toBe('none');
        expect(resolveStyle(button, 'box-shadow', states)).toBe('none');
      });
    });
  });
});

describe('Button styles — loading', () => {
  const variants = [
    { name: 'button', props: { isLoading: true } },
    { name: 'link', props: { as: 'a' as const, isLoading: true } },
  ];
  const getSpinner = (button: HTMLElement) => {
    const spinner = button.querySelector('.superui-button__spinner');
    if (!spinner) throw new Error('No spinner');
    return spinner;
  };

  describe.each(allKinds)('%s', (kind) => {
    it.each(variants)('keeps its fill and text, and ignores the pointer: $name', ({ props }) => {
      render(<Button kind={kind} data-testid="button" {...props}>Label</Button>);
      const button = screen.getByTestId('button');
      const [fill, text] = colors[kind];
      interactions.forEach(({ states }) => {
        expect(resolveStyle(button, 'background-color', states)).toBe(toValue(fill));
        expect(resolveStyle(button, 'background-image', states)).toBe('none');
        expect(resolveStyle(button, 'color', states)).toBe(toValue(text));
      });
      expect(resolveStyle(button, 'pointer-events')).toBe('none');
    });

    it.each([false, true])('has a spinner in the text color (selected: %s)', (isSelected) => {
      render(<Button kind={kind} isSelected={isSelected} isLoading>Label</Button>);
      const button = screen.getByRole('button');
      const tokens = JSON.parse(readSource('../../tokens/build/json/tokens.json'));
      const spinner = resolveStyle(getSpinner(button), 'color').slice(6, -1);
      const text = resolveStyle(button, 'color').slice(6, -1);
      expect(tokens[spinner].hex).toBe(tokens[text].hex);
      expect(tokens[spinner].dark?.hex).toBe(tokens[text].dark?.hex);
    });
  });

  it('puts the spinner next to the label, not above it', () => {
    render(<Button isLoading>Label</Button>);
    const button = screen.getByRole('button');
    expect(resolveStyle(button, 'display')).toBe('inline-flex');
    expect(resolveStyle(button, 'flex-direction')).toBe('');
  });

  it('draws a faint ring behind the moving arc', () => {
    render(<Button isLoading>Label</Button>);
    const spinner = getSpinner(screen.getByRole('button'));
    expect(resolveStyle(spinner, 'border-block-start-color')).toBe('currentcolor');
    expect(resolveStyle(spinner, 'opacity', [], '::before')).toBe(
      'var(--button-spinner-ring-opacity)'
    );
  });
});

describe('Button styles — inside ButtonGroup', () => {
  it('uses the selected hover style and keeps the focus ring', () => {
    render(
      <ButtonGroup selected={0}>
        <Button>One</Button>
        <Button>Two</Button>
      </ButtonGroup>
    );
    const button = screen.getByRole('button', { name: 'One' });
    expect(resolveStyle(button, 'background-image', ['hover'])).toBe(
      layer('color-accent-layer-hover')
    );
    expect(resolveStyle(button, 'outline', ['focus-visible', 'hover'])).toBe(ring);
  });

  it('shows a selected button as disabled when the group is disabled', () => {
    render(
      <ButtonGroup selected={0} disabled>
        <Button>One</Button>
      </ButtonGroup>
    );
    const button = screen.getByRole('button', { name: 'One' });
    expect(resolveStyle(button, 'background-color')).toBe('var(--color-background-disabled)');
    expect(resolveStyle(button, 'color')).toBe('var(--color-text-disabled)');
  });
});

describe('Button styles — banner close buttons', () => {
  it.each([
    { name: 'Banner', banner: <Banner onClose={() => undefined}>Message</Banner> },
    { name: 'SystemBanner', banner: <SystemBanner onClose={() => undefined}>Message</SystemBanner> },
  ])('$name keeps the hover and pressed colors and a focus ring', ({ banner }) => {
    render(banner);
    const button = screen.getByRole('button');

    // A box-shadow fill from the banner would paint over the button's background.
    interactions.forEach(({ name, states }) => {
      expect(resolveStyle(button, 'box-shadow', states)).toBe('');
      expect(resolveStyle(button, 'outline', ['focus-visible', ...states])).toContain(
        'var(--color-border-focus)'
      );
      expect(resolveStyle(button, 'background-image', states)).toBe(layer(quietLayers[name]));
    });
  });
});
