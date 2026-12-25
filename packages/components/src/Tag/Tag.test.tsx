import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Tag } from './Tag';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Tag — rendering', () => {
  it('renders children', () => {
    render(<Tag>Design</Tag>);
    expect(screen.getByText('Design')).toBeInTheDocument();
  });

  it('renders a <span> root element', () => {
    const { container } = render(<Tag>Design</Tag>);
    expect(container.firstChild?.nodeName).toBe('SPAN');
  });

  it('applies a custom className', () => {
    const { container } = render(<Tag className="custom">Design</Tag>);
    expect(container.firstChild).toHaveClass('custom');
  });

  it('forwards a ref to the root element', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<Tag ref={ref}>Design</Tag>);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('SPAN');
  });
});

/* ─── Variants ───────────────────────────────────────────────────────────────── */

describe('Tag — variants', () => {
  const variants = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'] as const;

  variants.forEach((variant) => {
    it(`applies the "${variant}" variant class`, () => {
      const { container } = render(<Tag variant={variant}>{variant}</Tag>);
      expect(container.firstChild).toHaveClass(`superui-tag--${variant}`);
    });
  });

  it('defaults to variant="neutral"', () => {
    const { container } = render(<Tag>Default</Tag>);
    expect(container.firstChild).toHaveClass('superui-tag--neutral');
  });
});

/* ─── Remove button ──────────────────────────────────────────────────────────── */

describe('Tag — onRemove', () => {
  it('renders a close button when onRemove is provided', () => {
    render(<Tag onRemove={vi.fn()}>React</Tag>);
    expect(screen.getByRole('button', { name: 'Remove React' })).toBeInTheDocument();
  });

  it('does NOT render a close button when onRemove is absent', () => {
    render(<Tag>React</Tag>);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('calls onRemove when the close button is clicked', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    render(<Tag onRemove={onRemove}>React</Tag>);
    await user.click(screen.getByRole('button', { name: 'Remove React' }));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('close button has a descriptive aria-label', () => {
    render(<Tag onRemove={vi.fn()}>TypeScript</Tag>);
    expect(
      screen.getByRole('button', { name: 'Remove TypeScript' })
    ).toBeInTheDocument();
  });
});

/* ─── Icon slot ──────────────────────────────────────────────────────────────── */

describe('Tag — icon slot', () => {
  it('renders the icon when provided', () => {
    render(
      <Tag icon={<svg data-testid="tag-icon" />}>With icon</Tag>
    );
    expect(screen.getByTestId('tag-icon')).toBeInTheDocument();
  });

  it('does NOT render an icon wrapper when icon is absent', () => {
    const { container } = render(<Tag>No icon</Tag>);
    expect(container.querySelector('.superui-tag__icon')).not.toBeInTheDocument();
  });
});

/* ─── Pressing ───────────────────────────────────────────────────────────────── */

/** Both forms: the tag is the button, or its label is because it can also be removed. */
const forms = [
  ['', {}],
  [' that can be removed', { onRemove: vi.fn() }],
] as const;

describe.each(forms)('Tag — clickable%s', (_name, props) => {
  const press = () => screen.getByRole('button', { name: 'Sale' });

  it('is one button that Tab reaches', async () => {
    const user = userEvent.setup();
    render(<Tag clickable {...props}>Sale</Tag>);
    await user.tab();
    expect(press()).toHaveFocus();
    expect(press()).not.toHaveAttribute('aria-pressed');
  });

  it.each([
    ['a click', (user: ReturnType<typeof userEvent.setup>) => user.click(press())],
    ['Enter', (user: ReturnType<typeof userEvent.setup>) => user.keyboard('{Enter}')],
    ['Space', (user: ReturnType<typeof userEvent.setup>) => user.keyboard(' ')],
  ])('calls onClick once for %s', async (_key, act) => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Tag clickable {...props} onClick={(e) => onClick(e.type)}>Sale</Tag>);
    press().focus();
    await act(user);
    expect(onClick.mock.calls).toEqual([['click']]);
  });

  it('says whether it is on', async () => {
    const user = userEvent.setup();
    function Example() {
      const [on, setOn] = useState(false);
      return <Tag clickable isChecked={on} {...props} onClick={() => setOn(!on)}>Sale</Tag>;
    }
    render(<Example />);
    expect(press()).toHaveAttribute('aria-pressed', 'false');
    await user.tab();
    await user.keyboard(' ');
    expect(press()).toHaveAttribute('aria-pressed', 'true');
    await user.keyboard('{Enter}');
    expect(press()).toHaveAttribute('aria-pressed', 'false');
  });

  it('can be an option in a list box', async () => {
    const { container } = render(
      <div role="listbox" aria-label="Filters">
        <Tag clickable isChecked role="option" aria-describedby="help" tabIndex={-1} {...props}>Sale</Tag>
      </div>
    );
    const option = screen.getByRole('option', { name: 'Sale', selected: true });
    expect(option).toHaveAttribute('tabindex', '-1');
    expect(option).toHaveAttribute('aria-describedby', 'help');
    expect(container.querySelectorAll('[aria-describedby]')).toHaveLength(1);
  });

  it('does nothing when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Tag clickable disabled {...props} onClick={onClick}>Sale</Tag>);
    await user.tab();
    expect(document.body).toHaveFocus();
    fireEvent.click(press());
    fireEvent.keyDown(press(), { key: 'Enter' });
    fireEvent.keyDown(press(), { key: ' ' });
    fireEvent.keyUp(press(), { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();
    expect(press().matches(':disabled, [aria-disabled="true"]')).toBe(true);
  });

  it('keeps the ref, class and other attributes on the tag', () => {
    const ref = React.createRef<HTMLSpanElement>();
    render(<Tag ref={ref} clickable className="custom" data-testid="tag" {...props}>Sale</Tag>);
    expect(ref.current).toBe(screen.getByTestId('tag'));
    expect(ref.current).toHaveClass('superui-tag', 'custom');
  });

  it('passes axe', async () => {
    const { container } = render(<Tag clickable isChecked {...props}>Sale</Tag>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Tag — keys like a real button', () => {
  it('presses with Space when it is let go, and not after focus has moved', () => {
    const onClick = vi.fn();
    render(<Tag clickable onClick={onClick}>Sale</Tag>);
    const tag = screen.getByRole('button');
    /* fireEvent returns false when the default action, scrolling, is prevented. */
    expect(fireEvent.keyDown(tag, { key: ' ' })).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.blur(tag);
    fireEvent.keyUp(tag, { key: ' ' });
    expect(onClick).not.toHaveBeenCalled();
  });

  it('presses once while Enter is held down', () => {
    const onClick = vi.fn();
    render(<Tag clickable onClick={onClick}>Sale</Tag>);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter', repeat: true });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('leaves a key alone that your own handler has taken', () => {
    const onClick = vi.fn();
    render(<Tag clickable onClick={onClick} onKeyDown={(e) => e.preventDefault()}>Sale</Tag>);
    fireEvent.keyDown(screen.getByRole('button'), { key: 'Enter' });
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Tag — clickable and removable', () => {
  it('has two buttons side by side, not one inside the other', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onRemove = vi.fn();
    const { container } = render(<Tag clickable onClick={onClick} onRemove={onRemove}>Sale</Tag>);
    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(container.querySelector('button button, [role] button, [tabindex] button')).toBeNull();

    const remove = screen.getByRole('button', { name: 'Remove Sale' });
    await user.click(remove);
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onRemove).toHaveBeenCalledTimes(3);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disables removing too', () => {
    render(<Tag disabled onRemove={vi.fn()}>Sale</Tag>);
    expect(screen.getByRole('button', { name: 'Remove Sale' })).toBeDisabled();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Tag — accessibility', () => {
  it('passes axe with default props', async () => {
    const { container } = render(<Tag>Design</Tag>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with onRemove', async () => {
    const { container } = render(<Tag onRemove={vi.fn()}>Design</Tag>);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with icon', async () => {
    const { container } = render(
      <Tag icon={<svg aria-hidden="true" />}>Design</Tag>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for all variants', async () => {
    const variants = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'] as const;
    for (const variant of variants) {
      const { container } = render(<Tag variant={variant}>{variant}</Tag>);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    }
  });
});
