import React from 'react';
import { describe, it, expect, vi, beforeAll } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Button } from './Button';

/* ─── Setup ──────────────────────────────────────────────────────────────────── */

beforeAll(() => {
  /**
   * CSS custom properties are not resolved in jsdom, so transitions and token-
   * driven styles will not render. The tests focus on accessible structure,
   * class names, and behaviour.
   */
});

/* ─── Render ─────────────────────────────────────────────────────────────────── */

describe('Button — rendering', () => {
  it('renders without crashing with default props', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('renders a <button> element by default', () => {
    render(<Button>Click me</Button>);
    const el = screen.getByRole('button', { name: 'Click me' });
    expect(el.tagName).toBe('BUTTON');
  });

  it('renders as a different element when `as` prop is provided', () => {
    render(
      <Button as="a" href="/test">
        Link button
      </Button>
    );
    const el = screen.getByRole('link', { name: 'Link button' });
    expect(el.tagName).toBe('A');
    expect(el).toHaveAttribute('href', '/test');
  });

  it('has type="button" by default', () => {
    render(<Button>Submit</Button>);
    expect(screen.getByRole('button', { name: 'Submit' })).toHaveAttribute('type', 'button');
  });

  it('applies a custom className', () => {
    render(<Button className="my-class">Label</Button>);
    expect(screen.getByRole('button', { name: 'Label' })).toHaveClass('my-class');
  });

  it('renders startEnhancer and endEnhancer', () => {
    render(
      <Button startEnhancer={<svg data-testid="start-icon" />} endEnhancer={<svg data-testid="end-icon" />}>
        With icons
      </Button>
    );
    expect(screen.getByTestId('start-icon')).toBeInTheDocument();
    expect(screen.getByTestId('end-icon')).toBeInTheDocument();
  });

  it('applies fullWidth class when fullWidth is true', () => {
    render(<Button fullWidth>Full</Button>);
    expect(screen.getByRole('button', { name: 'Full' })).toHaveClass('superui-button--full-width');
  });

  it('forwards a ref to the underlying element', () => {
    const ref = React.createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Ref button</Button>);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('BUTTON');
  });
});

/* ─── Kinds ─────────────────────────────────────────────────────────────────── */

describe('Button — kinds', () => {
  const kinds = [
    { kind: 'primary', expectedClass: 'superui-button--primary' },
    { kind: 'secondary', expectedClass: 'superui-button--secondary' },
    { kind: 'tertiary', expectedClass: 'superui-button--tertiary' },
    { kind: 'dangerPrimary', expectedClass: 'superui-button--danger-primary' },
    { kind: 'dangerSecondary', expectedClass: 'superui-button--danger-secondary' },
    { kind: 'dangerTertiary', expectedClass: 'superui-button--danger-tertiary' },
  ] as const;

  kinds.forEach(({ kind, expectedClass }) => {
    it(`renders kind="${kind}" with the correct class`, () => {
      render(<Button kind={kind}>{kind}</Button>);
      const el = screen.getByRole('button', { name: kind });
      expect(el).toHaveClass(expectedClass);
    });
  });

  it('defaults to kind="primary"', () => {
    render(<Button>Default</Button>);
    expect(screen.getByRole('button', { name: 'Default' })).toHaveClass('superui-button--primary');
  });
});

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

describe('Button — sizes', () => {
  const sizes = [
    { size: 'xsmall', expectedClass: 'superui-button--xsmall' },
    { size: 'small', expectedClass: 'superui-button--small' },
    { size: 'medium', expectedClass: 'superui-button--medium' },
    { size: 'large', expectedClass: 'superui-button--large' },
  ] as const;

  sizes.forEach(({ size, expectedClass }) => {
    it(`renders size="${size}" with the correct class`, () => {
      render(<Button size={size}>{size}</Button>);
      const el = screen.getByRole('button', { name: size });
      expect(el).toHaveClass(expectedClass);
    });
  });

  it('defaults to size="medium"', () => {
    render(<Button>Default</Button>);
    expect(screen.getByRole('button', { name: 'Default' })).toHaveClass('superui-button--medium');
  });
});

/* ─── Click handling ─────────────────────────────────────────────────────────── */

describe('Button — click handling', () => {
  it('fires onClick when clicked', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(<Button onClick={handler}>Click me</Button>);
    await user.click(screen.getByRole('button', { name: 'Click me' }));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does NOT fire onClick when disabled', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(
      <Button disabled onClick={handler}>
        Disabled
      </Button>
    );
    const btn = screen.getByRole('button', { name: 'Disabled' });
    // Disabled native buttons are not interactable
    await user.click(btn).catch(() => {
      /* userEvent may throw on disabled — swallow */
    });
    expect(handler).not.toHaveBeenCalled();
  });

  it('does NOT fire onClick when loading', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(
      <Button isLoading onClick={handler}>
        Save
      </Button>
    );
    const btn = screen.getByRole('button');
    await user.click(btn).catch(() => {
      /* swallow */
    });
    expect(handler).not.toHaveBeenCalled();
  });
});

/* ─── Disabled state ─────────────────────────────────────────────────────────── */

describe('Button — disabled state', () => {
  it('has the disabled attribute when disabled=true', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button', { name: 'Disabled' })).toBeDisabled();
  });

  it('is not disabled when disabled=false', () => {
    render(<Button disabled={false}>Active</Button>);
    expect(screen.getByRole('button', { name: 'Active' })).not.toBeDisabled();
  });
});

describe('Button — disabled link', () => {
  it.each([{ disabled: true }, { isLoading: true }])('cannot be followed with %o', (props) => {
    render(
      <Button as="a" href="/classes" {...props}>
        See classes
      </Button>
    );
    const link = screen.getByRole('link', { name: 'See classes' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
  });

  it('stays in the tab order, and Enter does nothing', async () => {
    const user = userEvent.setup();
    const handler = vi.fn();
    render(
      <Button as="a" href="/classes" disabled onClick={handler}>
        See classes
      </Button>
    );
    await user.tab();
    expect(screen.getByRole('link')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(handler).not.toHaveBeenCalled();
  });

  it('gets its address back when it is enabled', () => {
    const { rerender } = render(<Button as="a" href="/classes" disabled>See classes</Button>);
    rerender(<Button as="a" href="/classes">See classes</Button>);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/classes');
    expect(link).not.toHaveAttribute('role');
    expect(link).not.toHaveAttribute('tabindex');
    expect(link).not.toHaveAttribute('aria-disabled');
  });

  it('stops the click of a router link, which keeps its address', () => {
    const follow = vi.fn();
    /* Router links move only if nothing prevented the click. */
    const RouterLink = ({ to, onClick, ...rest }: { to: string; onClick?: React.MouseEventHandler }) => (
      <a
        {...rest}
        href={to}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) follow(to);
          event.preventDefault();
        }}
      />
    );
    const { rerender } = render(<Button as={RouterLink} to="/classes" disabled>See classes</Button>);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(link);
    expect(follow).not.toHaveBeenCalled();
    rerender(<Button as={RouterLink} to="/classes">See classes</Button>);
    fireEvent.click(link);
    expect(follow).toHaveBeenCalledWith('/classes');
  });

  it('passes axe', async () => {
    const { container } = render(<Button as="a" href="/classes" disabled>See classes</Button>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Loading state ──────────────────────────────────────────────────────────── */

describe('Button — loading state', () => {
  it('is disabled when loading, and keeps the focus', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Button>Save</Button>);
    await user.tab();
    rerender(<Button isLoading>Save</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveFocus();
    rerender(<Button>Save</Button>);
    expect(button).toHaveFocus();
    expect(button).not.toHaveAttribute('aria-disabled');
  });

  it('takes the focus away when it is disabled too', () => {
    render(<Button isLoading disabled>Save</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('sends no form a second time while loading', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <input aria-label="Name" />
        <Button type="submit" isLoading>Save</Button>
      </form>
    );
    await user.type(screen.getByRole('textbox'), 'Ada{Enter}');
    screen.getByRole('button').focus();
    await user.keyboard('{Enter} ');
    screen.getByRole('button').click();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('sets aria-busy when loading', () => {
    render(<Button isLoading>Save</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });

  it('shows loadingText when provided', () => {
    render(
      <Button isLoading loadingText="Saving…">
        Save
      </Button>
    );
    expect(screen.getByText('Saving…')).toBeInTheDocument();
  });

  it('applies the loading class when loading', () => {
    render(<Button isLoading>Save</Button>);
    expect(screen.getByRole('button')).toHaveClass('superui-button--loading');
  });

  it('renders the spinner element when loading', () => {
    render(<Button isLoading>Save</Button>);
    expect(
      screen.getByRole('button').querySelector('.superui-button__spinner')
    ).toBeInTheDocument();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Button — accessibility', () => {
  it('passes axe with default props', async () => {
    const { container } = render(<Button>Accessible button</Button>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe in disabled state', async () => {
    const { container } = render(<Button disabled>Disabled button</Button>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe in loading state with loadingText', async () => {
    const { container } = render(
      <Button isLoading loadingText="Loading…">
        Submit
      </Button>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for the dangerPrimary kind', async () => {
    const { container } = render(
      <Button kind="dangerPrimary">Delete item</Button>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for the tertiary kind', async () => {
    const { container } = render(<Button kind="tertiary">More info</Button>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
