import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Rating } from './Rating';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Rating — rendering', () => {
  it('renders without crashing', () => {
    render(<Rating aria-label="Rating" />);
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
  });

  it('renders 5 stars by default', () => {
    render(<Rating aria-label="Rating" />);
    const stars = screen.getAllByRole('radio');
    expect(stars).toHaveLength(5);
  });

  it('renders custom number of stars via count prop', () => {
    render(<Rating aria-label="Rating" count={3} />);
    const stars = screen.getAllByRole('radio');
    expect(stars).toHaveLength(3);
  });

  it('applies a custom className', () => {
    render(<Rating aria-label="Rating" className="my-rating" />);
    expect(screen.getByRole('radiogroup')).toHaveClass('my-rating');
  });

  it('applies size class', () => {
    render(<Rating aria-label="Rating" size="large" />);
    expect(screen.getByRole('radiogroup')).toHaveClass('superui-rating--large');
  });

  it('forwards a ref to the root element', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Rating ref={ref} aria-label="Rating" />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});

/* ─── Value display ──────────────────────────────────────────────────────────── */

describe('Rating — value', () => {
  it('marks the correct star as checked based on value', () => {
    render(<Rating aria-label="Rating" value={3} />);
    const stars = screen.getAllByRole('radio');
    expect(stars[2]).toHaveAttribute('aria-checked', 'true');
  });

  it('fills selected stars and outlines the rest', () => {
    render(<Rating aria-label="Rating" value={2} count={3} />);
    const [first, second, third] = screen
      .getAllByRole('radio')
      .map((star) => star.querySelector('path')?.getAttribute('d'));
    expect(first).toBe(second);
    expect(third).not.toBe(second);
  });

  it('gives the value as the chosen star, not as a number a radio group can not have', () => {
    render(<Rating aria-label="Rating" value={4} />);
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName('4 stars');
    const names = screen.getByRole('radiogroup').getAttributeNames();
    expect(names.filter((name) => name.startsWith('aria-value'))).toEqual([]);
  });

  it.each([[3.5, '3.5 stars'], [3.4, '3.4 stars'], [4.8, '4.8 stars'], [9, '5 stars'], [3, '3 stars']])('says %s exactly when it is read-only', async (value, name) => {
    const { container } = render(<Rating aria-label="Average" value={value} readOnly />);
    expect(screen.getByRole('radio', { checked: true })).toHaveAccessibleName(name);
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Read-only mode ─────────────────────────────────────────────────────────── */

describe('Rating — readOnly', () => {
  it('disables all star buttons when readOnly', () => {
    render(<Rating aria-label="Rating" value={3} readOnly />);
    const stars = screen.getAllByRole('radio');
    stars.forEach((star) => {
      expect(star).toBeDisabled();
    });
  });

  it('sets aria-readonly on the root', () => {
    render(<Rating aria-label="Rating" readOnly />);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-readonly', 'true');
  });
});

/* ─── Interactivity ──────────────────────────────────────────────────────────── */

describe('Rating — interactivity', () => {
  it('calls onChange when a star is clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating aria-label="Rating" value={0} onChange={onChange} />);
    const stars = screen.getAllByRole('radio');
    await user.click(stars[2]);
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it('does not call onChange when readOnly', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating aria-label="Rating" value={2} readOnly onChange={onChange} />);
    const stars = screen.getAllByRole('radio');
    await user.click(stars[0]);
    expect(onChange).not.toHaveBeenCalled();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Rating — accessibility', () => {
  it('each star has an aria-label with star count', () => {
    render(<Rating aria-label="Rating" />);
    const stars = screen.getAllByRole('radio');
    expect(stars[0]).toHaveAttribute('aria-label', '1 star');
    expect(stars[1]).toHaveAttribute('aria-label', '2 stars');
  });

  it('passes axe with default props', async () => {
    const { container } = render(<Rating aria-label="Rating" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Arrow keys ─────────────────────────────────────────────────────────────── */

describe('Rating — arrow keys', () => {
  it('moves focus with the value, so repeated presses keep going', async () => {
    function Controlled() {
      const [value, setValue] = React.useState(1);
      return <Rating aria-label="Rating" value={value} onChange={setValue} />;
    }
    const user = userEvent.setup();
    render(<Controlled />);
    await user.tab();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('radio', { name: '3 stars' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '3 stars' })).toBeChecked();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('radio', { name: '2 stars' })).toHaveFocus();
  });

  it('can be reached when the value is above the count', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Rating aria-label="Rating" value={9} count={5} onChange={onChange} />);
    await user.tab();
    expect(screen.getByRole('radio', { name: '5 stars' })).toHaveFocus();
    expect(screen.getByRole('radio', { name: '5 stars' })).toBeChecked();
    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenCalledExactlyOnceWith(4);
  });
});
