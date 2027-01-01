import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { PageControl, type PageControlProps } from './PageControl';

function Example({ start = 0, onChange, ...props }: Partial<PageControlProps> & { start?: number }) {
  const [page, setPage] = useState(start);
  return <PageControl numPages={12} currentPage={page} onChange={(next) => { setPage(next); onChange?.(next); }} {...props} />;
}
const names = () => screen.getAllByRole('tab').map((dot) => dot.getAttribute('aria-label'));
const ends = () => screen.getAllByRole('tab').map((dot) => dot.classList.contains('superui-page-control__dot--end'));
const key = (name: string) => fireEvent.keyDown(document.activeElement as Element, { key: name });

describe('PageControl — many pages', () => {
  it.each([
    [0, 1, [false, false, false, false, true]],
    [5, 4, [true, false, false, false, true]],
    [11, 8, [true, false, false, false, false]],
  ])('shows the dots around page index %i', (start, first, small) => {
    render(<Example start={start} maxDots={5} />);
    expect(names()).toEqual([0, 1, 2, 3, 4].map((offset) => `Page ${first + offset}`));
    expect(ends()).toEqual(small);
  });

  it('says how many pages there are', async () => {
    const { container } = render(<Example start={5} maxDots={5} />);
    expect(screen.getByRole('tab', { selected: true })).toHaveAttribute('aria-posinset', '6');
    expect(screen.getByRole('tab', { selected: true })).toHaveAttribute('aria-setsize', '12');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps focus on the current dot when the dots move', () => {
    render(<Example start={5} maxDots={5} />);
    screen.getByRole('tab', { selected: true }).focus();
    for (const [name, page] of [['ArrowRight', 7], ['End', 12], ['ArrowRight', 1], ['ArrowLeft', 12], ['Home', 1]] as const) {
      key(name);
      expect(screen.getByRole('tab', { name: `Page ${page}` })).toHaveFocus();
    }
  });

  it('shows all dots without maxDots, or when they fit', () => {
    const { rerender } = render(<Example />);
    expect(names()).toHaveLength(12);
    expect(screen.getAllByRole('tab')[0]).not.toHaveAttribute('aria-setsize');
    rerender(<Example maxDots={20} />);
    expect(names()).toHaveLength(12);
    expect(ends()).not.toContain(true);
  });
});

describe('PageControl — words and states', () => {
  it('can be translated', () => {
    render(<Example numPages={2} labels={{ pages: 'Seiten', page: (page, count) => `Seite ${page} von ${count}` }} />);
    expect(screen.getByRole('tablist', { name: 'Seiten' })).toBeInTheDocument();
    expect(names()).toEqual(['Seite 1 von 2', 'Seite 2 von 2']);
  });

  it('does nothing when it is disabled', async () => {
    const onChange = vi.fn();
    render(<Example disabled onChange={onChange} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Page 2' }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-disabled', 'true');
  });

  it('swaps the arrow keys in a right-to-left page', () => {
    render(<><style>{'* { direction: rtl; }'}</style><Example start={3} /></>);
    screen.getByRole('tab', { selected: true }).focus();
    key('ArrowLeft');
    expect(screen.getByRole('tab', { name: 'Page 5' })).toHaveFocus();
  });
});
