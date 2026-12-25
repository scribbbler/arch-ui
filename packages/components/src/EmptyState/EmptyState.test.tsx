import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Button } from '../Button';
import { createStyleResolver } from '../test-utils/cascade';
import { contrast } from '../test-utils/contrast';
import { EmptyState, type EmptyStateKind } from './EmptyState';

const kinds: EmptyStateKind[] = ['firstUse', 'allDone', 'notFound', 'error'];

const full = (
  <EmptyState
    title="No recipes yet"
    description="Save a glaze recipe to find it here."
    action={<Button>Add a recipe</Button>}
  />
);

describe('EmptyState', () => {
  it('shows a heading, the text and the button', () => {
    render(full);
    expect(screen.getByRole('heading', { level: 2, name: 'No recipes yet' })).toBeInTheDocument();
    expect(screen.getByText('Save a glaze recipe to find it here.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add a recipe' })).toBeInTheDocument();
  });

  it('uses the level you ask for', () => {
    render(<EmptyState title="No recipes yet" level={4} />);
    expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
  });

  it('has a different icon for each kind, hidden from screen readers', () => {
    const icons = kinds.map((kind) => {
      const { container, unmount } = render(<EmptyState title="Nothing" kind={kind} />);
      const icon = container.querySelector('.superui-empty-state__icon');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      const drawing = icon?.innerHTML;
      unmount();
      return drawing;
    });
    expect(new Set(icons).size).toBe(4);
  });

  it('takes another icon, or none', () => {
    const { container, rerender } = render(<EmptyState title="Nothing" icon={<svg data-testid="mug" />} />);
    expect(screen.getByTestId('mug')).toBeInTheDocument();
    rerender(<EmptyState title="Nothing" icon={null} />);
    expect(container.querySelector('svg')).toBeNull();
  });

  it.each(['small', 'large'] as const)('has the size %s', (size) => {
    const { container } = render(<EmptyState title="Nothing" size={size} />);
    expect(container.firstChild).toHaveClass(`superui-empty-state--${size}`);
  });

  it('shows only placeholders while loading', () => {
    const { container } = render(React.cloneElement(full, { isLoading: true, labels: { loading: 'Un moment' } }));
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Un moment')).toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('.superui-skeleton')).toHaveLength(3);
  });

  it('passes on className, other attributes and the ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<EmptyState ref={ref} title="Nothing" className="mine" data-testid="root" />);
    expect(screen.getByTestId('root')).toBe(ref.current);
    expect(ref.current).toHaveClass('mine');
  });

  it('renders on a server', () => {
    expect(renderToString(full)).toContain('No recipes yet');
  });

  it.each(kinds)('has no accessibility violations (%s)', async (kind) => {
    const { container } = render(React.cloneElement(full, { kind }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(['light', 'dark'] as const)('has icons that stand out in the %s theme', (theme) => {
    const getStyle = createStyleResolver(['EmptyState/EmptyState.css']);
    kinds.forEach((kind) => {
      const { container, unmount } = render(<EmptyState title="Nothing" kind={kind} />);
      const icon = container.querySelector('.superui-empty-state__icon') as Element;
      const color = getStyle(icon, 'color');
      expect(contrast(color, [getStyle(icon, 'background-color')], theme)).toBeGreaterThanOrEqual(3);
      unmount();
    });
  });
});

describe('EmptyState announcements', () => {
  const heard = () =>
    Array.from(document.querySelectorAll('.superui-announcer > div'), (line) => line.textContent);
  const wait = () => act(() => vi.advanceTimersByTime(100));

  const clear = () => document.querySelectorAll('.superui-announcer').forEach((region) => region.remove());

  beforeEach(() => {
    clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    clear();
  });

  it.each([
    ['firstUse', false],
    ['allDone', false],
    ['notFound', true],
    ['error', true],
  ] as const)('%s is announced: %s', (kind, isAnnounced) => {
    render(<EmptyState title="No glazes found" description="Try another word." kind={kind} />);
    wait();
    expect(heard()).toEqual(isAnnounced ? ['No glazes found. Try another word.'] : []);
  });

  it('can be turned on and off', () => {
    render(<EmptyState title="All fired" kind="allDone" isAnnounced />);
    render(<EmptyState title="Offline" kind="error" isAnnounced={false} />);
    wait();
    expect(heard()).toEqual(['All fired']);
  });

  it('speaks once for the same words, and again for new ones', () => {
    const Example = ({ search }: { search: string }) => (
      <StrictMode><EmptyState kind="notFound" title={`No glazes match "${search}"`} /></StrictMode>
    );
    const { rerender } = render(<Example search="blu" />);
    rerender(<Example search="blu" />);
    wait();
    expect(heard()).toEqual(['No glazes match "blu"']);
    rerender(<Example search="blux" />);
    wait();
    expect(heard()).toEqual(['No glazes match "blu"', 'No glazes match "blux"']);
  });

  it('waits until loading is over', () => {
    const { rerender } = render(<EmptyState kind="error" title="No connection" isLoading />);
    wait();
    expect(heard()).toEqual([]);
    rerender(<EmptyState kind="error" title="No connection" />);
    wait();
    expect(heard()).toEqual(['No connection']);
  });
});
