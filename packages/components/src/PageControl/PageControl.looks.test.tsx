import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { PageControl } from './PageControl';

const resolveStyle = createStyleResolver(['PageControl/PageControl.css']);

describe('PageControl — looks and default value', () => {
  it('keeps the page itself, from defaultPage', () => {
    const onChange = vi.fn();
    render(<PageControl numPages={4} defaultPage={2} onChange={onChange} />);
    const dots = screen.getAllByRole('tab');
    expect(dots[2]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(dots[2], { key: 'ArrowRight' });
    expect(dots[3]).toHaveAttribute('aria-selected', 'true');
    expect(dots[3]).toHaveFocus();
    expect(onChange).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('works without any of them', () => {
    render(<PageControl numPages={3} />);
    fireEvent.click(screen.getAllByRole('tab')[1]);
    expect(screen.getAllByRole('tab')[1]).toHaveAttribute('aria-selected', 'true');
  });

  it('stays on the page of the app', () => {
    render(<PageControl numPages={3} currentPage={0} />);
    fireEvent.click(screen.getAllByRole('tab')[1]);
    expect(screen.getAllByRole('tab')[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('has a large size, also for the dots at the ends', () => {
    render(<PageControl numPages={9} maxDots={3} defaultPage={4} size="large" />);
    const [first, current] = screen.getAllByRole('tab');
    expect(resolveStyle(current, 'inline-size')).toBe('var(--page-control-dot-size-large)');
    expect(resolveStyle(first, 'inline-size')).toBe('var(--page-control-dot-size)');
  });

  it('can keep one theme', () => {
    const { rerender } = render(<PageControl numPages={3} theme="dark" />);
    expect(screen.getByRole('tablist')).toHaveAttribute('data-theme', 'dark');
    rerender(<PageControl numPages={3} />);
    expect(screen.getByRole('tablist')).not.toHaveAttribute('data-theme');
  });
});
