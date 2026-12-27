import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Button } from './Button';

const resolveStyle = createStyleResolver(['Button/Button.css']);

describe('Button accent and sizes', () => {
  it('starts an accent on the button alone, not a new section', () => {
    render(<Button accent="blue">Book</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('data-own-accent', 'blue');
    expect(button).not.toHaveAttribute('data-accent');
  });

  it('takes the accent around it with true', () => {
    render(<Button accent kind="secondary">Book</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('superui-button--accent');
    expect(button).not.toHaveAttribute('data-own-accent');
  });

  it('changes nothing without it', () => {
    render(<Button kind="secondary">Book</Button>);
    expect(resolveStyle(screen.getByRole('button'), 'background-color')).toBe('var(--color-action-secondary)');
  });

  it('has three strengths', () => {
    const get = (kind: 'primary' | 'secondary' | 'tertiary' | 'minimal') => {
      const { unmount } = render(<Button accent="teal" kind={kind}>Book</Button>);
      const button = screen.getByRole('button');
      const found = ['background-color', 'color'].map((name) => resolveStyle(button, name));
      unmount();
      return found;
    };
    expect(get('primary')).toEqual(['var(--color-action-primary)', 'var(--color-action-primary-text)']);
    expect(get('secondary')).toEqual(['var(--color-accent-subtle)', 'var(--color-accent-subtle-text)']);
    expect(get('tertiary')).toEqual(['var(--color-action-ghost)', 'var(--color-accent-subtle-text)']);
    expect(get('minimal')).toEqual(['var(--color-action-ghost)', 'var(--color-accent-subtle-text)']);
  });

  it('keeps danger red, and looks disabled when it is', () => {
    render(<><Button accent="teal" kind="dangerSecondary">Delete</Button><Button accent="teal" kind="secondary" disabled>Book</Button></>);
    expect(resolveStyle(screen.getByText('Delete').parentElement as HTMLElement, 'color')).toBe('var(--color-action-destructive-quiet-text)');
    expect(resolveStyle(screen.getByText('Book').parentElement as HTMLElement, 'background-color')).toBe('var(--color-background-disabled)');
  });

  it('fills with the main color when a secondary one is selected', () => {
    render(<Button accent="teal" kind="secondary" isSelected>Week</Button>);
    expect(resolveStyle(screen.getByRole('button'), 'background-color')).toBe('var(--color-action-primary)');
    expect(resolveStyle(screen.getByRole('button'), 'color')).toBe('var(--color-action-primary-text)');
  });

  it.each([['xxsmall', 'xxsmall'], ['xlarge', 'xlarge']] as const)('%s has its own height, also as a circle', (size, token) => {
    render(<Button size={size} shape="circle" aria-label="Add" startEnhancer={<svg />} />);
    const button = screen.getByRole('button');
    expect(resolveStyle(button, 'min-block-size')).toBe(`var(--button-height-${token})`);
    expect(resolveStyle(button, 'inline-size')).toBe(`var(--button-height-${token})`);
  });

  it('passes axe, and renders on a server', async () => {
    const ui = <Button accent="magenta" kind="tertiary" isLoading loadingText="Booking…">Book</Button>;
    const { container } = render(ui);
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(ui)).toContain('data-own-accent="magenta"');
  });
});
