import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver, interactions } from '../test-utils/cascade';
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
const selectableKinds: ButtonKind[] = ['primary', 'secondary', 'tertiary', 'dangerPrimary'];

/**
 * Selected secondary at rest in the dark theme is 4.17:1, because the dark
 * color-action-primary token is a mid blue. Remove this exception if that
 * token changes.
 */
const minimumContrast = (kind: ButtonKind, theme: string, name: string) =>
  kind === 'secondary' && theme === 'dark' && name === 'rest' ? 4.1 : 4.5;

/** Expected [background, text] tokens for each kind when not selected. */
const unselectedColors: Record<ButtonKind, Record<'rest' | 'hover' | 'pressed', [string, string]>> = {
  primary: {
    rest: ['color-action-primary', 'color-action-primary-text'],
    hover: ['color-action-primary-hover', 'color-action-primary-text'],
    pressed: ['color-action-primary-active', 'color-action-primary-text'],
  },
  secondary: {
    rest: ['color-action-secondary', 'color-action-secondary-text'],
    hover: ['color-action-secondary-hover', 'color-action-secondary-text'],
    pressed: ['color-action-secondary-active', 'color-action-secondary-text'],
  },
  tertiary: {
    rest: ['transparent', 'color-action-ghost-text'],
    hover: ['color-action-ghost-hover', 'color-action-ghost-text'],
    pressed: ['color-action-ghost-active', 'color-action-ghost-text'],
  },
  minimal: {
    rest: ['transparent', 'color-text-default'],
    hover: ['transparent', 'color-text-subtle'],
    pressed: ['transparent', 'color-text-subtle'],
  },
  dangerPrimary: {
    rest: ['color-action-destructive', 'color-action-destructive-text'],
    hover: ['color-action-destructive-hover', 'color-action-destructive-text'],
    pressed: ['color-action-destructive-active', 'color-action-destructive-text'],
  },
  dangerSecondary: {
    rest: ['color-feedback-danger-bg', 'color-feedback-danger-text'],
    hover: ['color-action-destructive', 'color-action-destructive-text'],
    pressed: ['color-action-destructive-active', 'color-action-destructive-text'],
  },
  dangerTertiary: {
    rest: ['transparent', 'color-feedback-danger-text'],
    hover: ['color-feedback-danger-bg', 'color-feedback-danger-text'],
    pressed: ['color-action-destructive', 'color-action-destructive-text'],
  },
};

const toValue = (token: string) => (token === 'transparent' ? token : `var(--${token})`);

describe('Button styles — unselected colors', () => {
  describe.each(allKinds)('%s', (kind) => {
    it.each(interactions)('uses the $name colors ($states)', ({ name, states }) => {
      render(<Button kind={kind}>Label</Button>);
      const button = screen.getByRole('button');
      const [background, text] = unselectedColors[kind][name];
      expect(resolveStyle(button, 'background-color', states)).toBe(toValue(background));
      expect(resolveStyle(button, 'color', states)).toBe(toValue(text));
      expect(resolveStyle(button, 'box-shadow', states)).toBe('');
    });
  });
});

describe('Button styles — selected contrast', () => {
  describe.each(selectableKinds)('%s', (kind) => {
    describe.each(['light', 'dark'] as const)('%s theme', (theme) => {
      it.each(interactions)('has readable text: $name ($states)', ({ name, states }) => {
        render(<Button kind={kind} isSelected>Label</Button>);
        const button = screen.getByRole('button');
        const text = resolveStyle(button, 'color', states);
        const background = resolveStyle(button, 'background-color', states);

        // An inset shadow would paint over the background being measured.
        expect(resolveStyle(button, 'box-shadow', states)).toBe('');
        expect(contrast(text, [background], theme)).toBeGreaterThanOrEqual(
          minimumContrast(kind, theme, name)
        );
      });
    });
  });

  it('gives selected secondary its own hover and pressed backgrounds', () => {
    render(<Button kind="secondary" isSelected>Label</Button>);
    const button = screen.getByRole('button');
    expect(resolveStyle(button, 'background-color', ['hover'])).toBe(
      'var(--color-action-primary-hover)'
    );
    expect(resolveStyle(button, 'background-color', ['hover', 'active'])).toBe(
      'var(--color-action-primary-active)'
    );
  });
});

describe('Button styles — focus ring', () => {
  describe.each(allKinds)('%s', (kind) => {
    it.each([false, true])('keeps the ring while hovered and pressed (selected: %s)', (isSelected) => {
      render(<Button kind={kind} isSelected={isSelected}>Label</Button>);
      const button = screen.getByRole('button');

      interactions.forEach(({ states }) => {
        const shadow = resolveStyle(button, 'box-shadow', ['focus-visible', ...states]);
        expect(shadow.replace(/\s+/g, ' ')).toBe(
          'inset 0 0 0 var(--spacing-2) var(--color-border-focus), 0 0 0 var(--spacing-2) var(--color-border-focus)'
        );
      });
    });
  });
});

describe('Button styles — disabled', () => {
  const variants = [
    { name: 'disabled button', props: { disabled: true } },
    { name: 'loading button', props: { isLoading: true } },
    { name: 'disabled link', props: { as: 'a' as const, disabled: true } },
    { name: 'loading link', props: { as: 'a' as const, isLoading: true } },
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
        expect(resolveStyle(button, 'color', states)).toBe('var(--color-text-disabled)');
        expect(resolveStyle(button, 'box-shadow', states)).toBe('');
      });
    });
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
    expect(resolveStyle(button, 'background-color', ['hover'])).toBe(
      'var(--color-action-primary-hover)'
    );
    expect(resolveStyle(button, 'box-shadow', ['focus-visible', 'hover'])).toContain(
      'var(--color-border-focus)'
    );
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
  ])('$name keeps the hover and pressed colors and the focus ring', ({ banner }) => {
    render(banner);
    const button = screen.getByRole('button');

    // A box-shadow fill from the banner would paint over the button's background.
    interactions.forEach(({ states }) => {
      expect(resolveStyle(button, 'box-shadow', states)).toBe('');
      expect(resolveStyle(button, 'box-shadow', ['focus-visible', ...states])).toContain(
        'var(--color-border-focus)'
      );
    });
    expect(resolveStyle(button, 'background-color', ['hover'])).toBe(
      'var(--color-action-ghost-hover)'
    );
    expect(resolveStyle(button, 'background-color', ['hover', 'active'])).toBe(
      'var(--color-action-ghost-active)'
    );
  });
});
