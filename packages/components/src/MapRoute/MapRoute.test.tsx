import React, { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { getMapRoutePoint, MapRoute } from './MapRoute';

const points = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];

describe('MapRoute', () => {
  it('draws the line on a wider one', () => {
    const { container } = render(<MapRoute points={points} />);
    expect([...container.querySelectorAll('path')].map((path) => path.getAttribute('d'))).toEqual([
      'M0 0 L100 0 L100 100',
      'M0 0 L100 0 L100 100',
    ]);
    expect(container.querySelector('path')).toHaveClass('superui-map-route__casing');
  });

  it('draws nothing without points', () => {
    const { container } = render(<MapRoute points={[]} />);
    expect(container.querySelector('path')).toHaveAttribute('d', '');
  });

  it('is an image with a label, and hidden without one', () => {
    const { container, rerender } = render(<MapRoute points={points} label="By the river, 12 minutes" />);
    expect(screen.getByRole('img')).toHaveAccessibleName('By the river, 12 minutes');
    rerender(<MapRoute points={points} />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it.each(['chosen', 'other', 'done'] as const)('has the variant %s', (variant) => {
    const { container } = render(<MapRoute points={points} variant={variant} />);
    expect(container.querySelector('svg')).toHaveClass(`superui-map-route--${variant}`);
  });

  it('can be chosen with a pointer', async () => {
    const onClick = vi.fn();
    const { container } = render(<MapRoute points={points} onClick={onClick} />);
    await userEvent.click(container.querySelector('.superui-map-route__target') as Element);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('passes ref and className, renders on the server and has no accessibility problems', async () => {
    const ref = createRef<SVGSVGElement>();
    const { container } = render(<MapRoute ref={ref} points={points} className="mine" label="Walk" />);
    expect(ref.current).toHaveClass('mine');
    expect(renderToString(<MapRoute points={points} label="Walk" />)).toContain('Walk');
    expect((await axe(container)).violations).toEqual([]);
  });
});

describe('getMapRoutePoint', () => {
  it.each([[0, 0, 0], [0.25, 50, 0], [0.5, 100, 0], [0.75, 100, 50], [1, 100, 100], [2, 100, 100], [-1, 0, 0]])(
    'finds the point at %d',
    (share, x, y) => {
      expect(getMapRoutePoint(points, share)).toEqual({ x, y });
    }
  );

  it('copes with one point, the same point twice, and none', () => {
    expect(getMapRoutePoint([{ x: 1, y: 2 }])).toEqual({ x: 1, y: 2 });
    expect(getMapRoutePoint([{ x: 1, y: 2 }, { x: 1, y: 2 }])).toEqual({ x: 1, y: 2 });
    expect(getMapRoutePoint([])).toBeUndefined();
  });
});
